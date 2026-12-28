import { DATASETS } from '@/content/datasets';
import { asset } from '@/lib/site';
import type { Cell, DatabaseId, DatasetId, Exercise, Result, TableInfo, Verdict } from '@/lib/types';

/* Page side of the SQL engine: loads tables when they are needed, runs queries in public/sql/worker.js with a time limit,
   and compares answers. Use it from client components only. */

export type Tell = (what: string) => void;
export class SlowQueryError extends Error {}
export class LoadError extends Error {}

type Job =
  { op: 'ping' } | { op: 'run' | 'lab'; sql: string } | { op: 'load'; name: string; text: string; clean?: boolean };
type Waiting = { ok: (v: unknown) => void; no: (e: Error) => void; timer?: ReturnType<typeof setTimeout> };

let worker: Worker | null = null;
let limit = 10_000;
let lastId = 0;
let waiting: Record<number, Waiting> = {};
let loaded = new Set<string>(); // tables the worker has now

/** Ends the worker and everything it was doing. The next query starts a new one. */
function kill(e: Error) {
  worker?.terminate();
  worker = null;
  loaded = new Set();
  const all = Object.values(waiting);
  waiting = {};
  all.forEach((w) => {
    clearTimeout(w.timer);
    w.no(e);
  });
}

function send<T>(job: Job, ms?: number): Promise<T> {
  return new Promise<T>((ok, no) => {
    if (!worker) {
      worker = new Worker(asset('sql/worker.js'));
      worker.onmessage = ({ data }) => {
        const w = waiting[data.id];
        if (!w) return;
        delete waiting[data.id];
        clearTimeout(w.timer);
        if ('err' in data) w.no(new Error(data.err));
        else w.ok(data.ok);
      };
      worker.onerror = (e) => {
        e.preventDefault();
        ready = null;
        kill(new LoadError('Could not load the database. Check your connection and try again.'));
      };
    }
    const id = ++lastId;
    const stop = () =>
      kill(
        new SlowQueryError(
          `This query ran for more than ${limit / 1000} seconds, so it was stopped. Look for a join with no ON condition, or a recursive query that never ends.`,
        ),
      );
    waiting[id] = { ok: ok as (v: unknown) => void, no, timer: ms ? setTimeout(stop, ms) : undefined };
    worker.postMessage({ ...job, id });
  });
}

let ready: Promise<void> | null = null;
/** Starts the database once. Browsers without WebAssembly get a slower one, so queries there may take longer. */
const start = () =>
  (ready ??= send<{ slow: boolean }>({ op: 'ping' }).then(({ slow }) => {
    if (slow) limit = 40_000;
  }));

const texts = new Map<string, string>();
async function download(file: string, tell?: Tell) {
  const had = texts.get(file);
  if (had) return had;
  const failed = 'Could not load the data. Check your connection and try again.';
  let out = '';
  try {
    const r = await fetch(asset('data/' + file));
    if (!r.ok) throw new Error(failed);
    if (r.body) {
      const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        out += value;
        tell?.(`Loading data, ${Math.round(out.length / 1024)} KB`);
      }
    } else out = await r.text();
  } catch {
    throw new LoadError(failed);
  }
  texts.set(file, out);
  return out;
}

/* ---------- tables ---------- */
type Loaded = { cols: string[]; types: string[]; rows: number };
const mine: Record<string, { text: string; info: Loaded }> = {}; // the visitor's own files, until the page is closed
const busy: Partial<Record<DatabaseId, Promise<void>>> = {};

async function need(db: DatabaseId, tell?: Tell) {
  if (db === 'mine') {
    for (const [name, t] of Object.entries(mine)) {
      if (loaded.has(name)) continue;
      await send({ op: 'load', name, text: t.text, clean: true });
      loaded.add(name);
    }
    return;
  }
  const load = async () => {
    for (const [name, t] of Object.entries(DATASETS[db as DatasetId].tables)) {
      if (loaded.has(name)) continue;
      const text = await download(t.file, tell);
      tell?.('Preparing tables');
      await send({ op: 'load', name, text });
      loaded.add(name);
    }
  };
  await (busy[db] ??= load().finally(() => delete busy[db]));
}

export async function addCsv(name: string, text: string) {
  await start();
  const info = await send<Loaded>({ op: 'load', name, text, clean: true });
  mine[name] = { text, info };
  loaded.add(name);
  return info;
}

/** The visitor's own files as tables. */
export const ownTables = (): TableInfo[] =>
  Object.entries(mine).map(([name, t]) => ({
    name,
    cols: t.info.cols.map((c, i) => [c, t.info.types[i].toLowerCase()]),
  }));

export async function run(db: DatabaseId, sql: string, tell?: Tell): Promise<Result> {
  await start();
  await need(db === 'lab' ? 'company' : db, tell);
  return send<Result>({ op: db === 'lab' ? 'lab' : 'run', sql }, limit);
}

/* ---------- comparing answers ---------- */
const text = (v: Cell) => {
  if (v === null) return '\u0000';
  if (typeof v !== 'number') return String(v).trim();
  return Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(4);
};
const near = (a: Cell, b: Cell) =>
  a === b || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= 0.011) || text(a) === text(b);
function compare(a: Cell[], b: Cell[]) {
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    const y = b[i];
    if (near(x, y)) continue;
    if (typeof x === 'number' && typeof y === 'number') return x - y;
    return text(x) < text(y) ? -1 : 1;
  }
  return 0;
}
const equal = (a: Cell[][], b: Cell[][]) =>
  a.length === b.length && a.every((r, i) => r.length === b[i].length && r.every((v, j) => near(v, b[i][j])));
const sorted = (a: Cell[][]) => [...a].sort(compare);
const same = (a: Cell[][], b: Cell[][], ordered?: boolean) => (ordered ? equal(a, b) : equal(sorted(a), sorted(b)));
const loose = (rows: Cell[][]) =>
  rows
    .map((r) => r.map(text).sort().join('\u0001'))
    .sort()
    .join();

/** Says what is different, without giving the answer away. */
function diagnose(yours: Result, ref: Result, ordered?: boolean) {
  const a = yours.rows;
  const b = ref.rows;
  if (yours.cols.length !== ref.cols.length)
    return `You returned ${yours.cols.length} column${yours.cols.length > 1 ? 's' : ''}. The question asks for ${ref.cols.length}: ${ref.cols.join(', ')}.`;
  if (!a.length)
    return 'Your query ran but returned no rows. Take out one condition at a time to see which one removes everything.';
  if (a.length === b.length && loose(a) === loose(b) && !same(a, b))
    return `The values are right but the columns are in a different order. Expected: ${ref.cols.join(', ')}.`;
  if (ordered && same(a, b)) return 'You have the right rows in the wrong order. Check your ORDER BY.';
  if (a.length !== b.length) {
    const hint =
      a.length > b.length
        ? 'Look for a missing filter, a missing GROUP BY or a join that repeats rows.'
        : 'Look for a filter that is too strict, or a join that drops unmatched rows.';
    return `You returned ${a.length.toLocaleString()} row${a.length > 1 ? 's' : ''}. The answer has ${b.length.toLocaleString()}. ${hint}`;
  }
  const x = ordered ? a : sorted(a);
  const y = ordered ? b : sorted(b);
  const wrong = ref.cols.filter((_, j) => x.some((r, i) => !near(r[j], y[i][j])));
  return `The number of rows is right, but values differ in: ${wrong.join(', ')}. Check the calculation, the rounding and which rows go into it.`;
}

/** Runs the answer and the reference query, and compares. When it matches a common mistake, that mistake is explained. */
export async function check(q: Exercise, sql: string, tell?: Tell): Promise<Verdict> {
  const res = await run(q.db, sql, tell);
  const ref = await run(q.db, q.sql);
  if (res.cols.length === ref.cols.length && same(res.rows, ref.rows, q.ordered)) return { ok: true, res };
  for (const [slip, t] of q.traps.entries()) {
    if (t.when && !new RegExp(t.when, 'i').test(sql)) continue;
    try {
      const r = await run(q.db, t.sql);
      if (r.cols.length === res.cols.length && same(res.rows, r.rows, q.ordered))
        return { ok: false, res, ref, why: t.why, trap: true, slip };
    } catch {
      // a trap that cannot run is only a missed hint
    }
  }
  return { ok: false, res, ref, why: diagnose(res, ref, q.ordered), trap: false };
}
