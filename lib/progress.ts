import { useSyncExternalStore } from 'react';

/* Progress. Guests keep it in this browser (localStorage). After sign-in the same data is also saved to the account:
   connect() takes any object with load() and save(data), and lib/account.ts supplies one that uses Supabase. */

type At = { at: number };
type Flag = At & { on: 0 | 1 };
export type Progress = {
  /** our SQL problems; help = 1 when the answer was opened first */
  solved: Record<string, At & { help: 0 | 1 }>;
  /** business follow-ups, first try only */
  so: Record<string, At & { ok: 0 | 1 }>;
  /** when the answer of a problem was opened */
  seen: Record<string, number>;
  lessons: Record<string, Flag>;
  /** spoken questions: points covered, out of how many */
  said: Record<string, At & { n: number; of: number }>;
  /** wrong and right checks for each problem */
  tries: Record<string, number>;
  /** ticked problems on other sites */
  ext: Record<string, Flag>;
  star: Record<string, Flag>;
  /** solved lesson exercises and fixed queries */
  ex: Record<string, number>;
  /** common mistakes made, as "problem:number of the trap", and how often */
  slips: Record<string, At & { n: number }>;
  /** checked answers, as "problem:time", newest hundred */
  runs: Record<string, At & { ok: 0 | 1; sql: string }>;
  /** the person's own notes on a problem */
  notes: Record<string, At & { text: string }>;
  /** how many things were finished on a day, as "2026-12-29" */
  days: Record<string, number>;
  /** when the person last cleared everything */
  reset: number;
};
type Part = Exclude<keyof Progress, 'reset'>;
export type Remote = { load: () => Promise<unknown>; save: (data: Progress) => Promise<void> };
export type SaveStatus = 'guest' | 'connecting' | 'account' | 'failed';

// These names are in visitors' browsers already. Changing one loses their progress.
const KEY = 'sqlprep:v1';
const DRAFTS = 'sqlprep:drafts';

const PARTS: Part[] = [
  'solved',
  'so',
  'seen',
  'lessons',
  'said',
  'tries',
  'ext',
  'star',
  'ex',
  'slips',
  'runs',
  'notes',
  'days',
];
const MAX_RUNS = 100;
const MAX_SQL = 800; // the account keeps 200 kB for each person
const empty = (): Progress => ({
  solved: {},
  so: {},
  seen: {},
  lessons: {},
  said: {},
  tries: {},
  ext: {},
  star: {},
  ex: {},
  slips: {},
  runs: {},
  notes: {},
  days: {},
  reset: 0,
});

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') || fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage is full or turned off: progress then lasts until the page is closed
  }
}

/** Fills in missing parts. Lessons are {at, on} so that undoing one survives a merge; older saves hold a plain time. */
function tidy(data: unknown): Progress {
  const d = { ...empty(), ...(data as Partial<Progress>) };
  d.lessons = Object.fromEntries(
    Object.entries(d.lessons).map(([k, v]) => [k, typeof v === 'number' ? { at: v, on: 1 } : v]),
  );
  return d;
}

/** Joins two saves. A later "clear my progress" wins; otherwise nothing that was done on either side is lost. */
export function merge(one: unknown, two: unknown): Progress {
  const a = tidy(one);
  const b = tidy(two);
  if (a.reset !== b.reset) return a.reset > b.reset ? a : b;
  const out = empty();
  out.reset = a.reset;
  for (const part of PARTS) {
    const x = a[part] as Record<string, number | At>;
    const y = b[part] as Record<string, number | At>;
    const to = out[part] as Record<string, number | At>;
    for (const id of new Set([...Object.keys(x), ...Object.keys(y)])) {
      const p = x[id];
      const q = y[id];
      if (p === undefined || q === undefined) to[id] = p ?? q;
      else if (typeof p === 'number' || typeof q === 'number')
        to[id] = part === 'tries' || part === 'days' ? Math.max(+p, +q) : Math.min(+p, +q);
      else to[id] = p.at >= q.at ? p : q;
    }
  }
  const runs = Object.entries(out.runs);
  if (runs.length > MAX_RUNS) out.runs = Object.fromEntries(runs.sort((x, y) => y[1].at - x[1].at).slice(0, MAX_RUNS));
  return out;
}

/* ---------- state ---------- */
const NOTHING = empty(); // what the server renders: a guest who has done nothing yet
let state: Progress | null = null;
let drafts: Record<string, string> | null = null;
let typed: Record<string, string> = {}; // the drafts written in this tab, which no other tab may undo
let remote: Remote | null = null;
let status: SaveStatus = 'guest';
let timer: ReturnType<typeof setTimeout> | undefined;
let saving = false;
let again = false;
let saved: Progress | null = null; // what the account got last

const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};

export const getProgress = () => (state ??= tidy(read(KEY, {})));
const getDrafts = () => (drafts ??= read<Record<string, string>>(DRAFTS, {}));

async function push() {
  if (!remote) return;
  if (saving) {
    again = true;
    return;
  }
  saving = true;
  const to = remote;
  try {
    const theirs = (await to.load()) || {};
    // Read our side only now: the person may have solved something while the account was loading.
    // After signing out in the meantime there is nothing left to save.
    if (remote === to) {
      const next = merge(getProgress(), theirs);
      state = next;
      write(KEY, next);
      await to.save(next);
      saved = next;
      if (remote === to) status = 'account';
    }
  } catch {
    if (remote === to) status = 'failed';
  }
  saving = false;
  tell();
  if (again) {
    again = false;
    void push();
  }
}

function change(next: Progress) {
  state = merge(next, read(KEY, {})); // another tab may have saved since we last looked
  write(KEY, state);
  clearTimeout(timer);
  timer = setTimeout(push, 800);
  tell();
}

/* ---------- changing it ---------- */
export function mark<P extends Part>(part: P, id: string, value: Progress[P][string]) {
  const s = getProgress();
  const next = { ...s, [part]: { ...s[part], [id]: value } };
  const today = dayOf(Date.now());
  if (finishes(part, value) && !(part === 'said' && s.said[id] && dayOf(s.said[id].at) === today)) {
    // ticking a second point of the same spoken answer is not a second thing
    next.days = { ...s.days, [today]: (activity(s)[today] ?? 0) + 1 };
  }
  change(next);
}
/** True for something finished, which counts for the streak. A right answer counts through `runs`, also the second time. */
function finishes(part: Part, value: unknown) {
  if (part === 'said' || part === 'ex') return true;
  if (part === 'runs') return !!(value as { ok: 0 | 1 }).ok;
  return (part === 'lessons' || part === 'ext') && !!(value as Flag).on;
}
export function saveRun(id: string, sql: string, ok: boolean) {
  const at = Date.now();
  mark('runs', `${id}:${at}`, { at, ok: ok ? 1 : 0, sql: sql.slice(0, MAX_SQL) });
}
export const flag = (part: 'lessons' | 'ext' | 'star', id: string, on: boolean) =>
  mark(part, id, { at: Date.now(), on: on ? 1 : 0 });
export const saveSpoken = (id: string, n: number, of: number) => mark('said', id, { at: Date.now(), n, of });

export const getDraft = (key: string): string | undefined => getDrafts()[key];
export function setDraft(key: string, value: string) {
  typed[key] = value;
  // another tab may have saved a draft since we last looked
  drafts = { ...getDrafts(), ...read<Record<string, string>>(DRAFTS, {}), [key]: value };
  write(DRAFTS, drafts);
  tell();
}

export function clearProgress() {
  typed = {};
  drafts = {};
  write(DRAFTS, drafts);
  change({ ...empty(), reset: Date.now() });
}

/* ---------- account ---------- */
export async function connect(to: Remote) {
  remote = to;
  status = 'connecting';
  tell();
  await push();
}
/** Saves what is pending. True when the account has everything. */
export async function flush() {
  do {
    clearTimeout(timer);
    while (saving) await new Promise((r) => setTimeout(r, 100));
    await push();
  } while (status === 'account' && saved !== state); // something was solved during the save: once more
  return status === 'account';
}
/** The login ended by itself or in another tab. What is saved in this browser stays. */
export function pause() {
  remote = null;
  clearTimeout(timer);
  status = 'guest';
  tell();
}
function forget() {
  state = empty();
  typed = {};
  drafts = {};
  pause();
}
/** After signing out: back to a guest with nothing saved here, in case the device is shared. */
export function disconnect() {
  try {
    localStorage.removeItem(KEY); // other open tabs see this and forget it too
    localStorage.removeItem(DRAFTS);
  } catch {}
  forget();
}

/* ---------- other tabs ---------- */
if (typeof window !== 'undefined') {
  // the browser sends this only to the tabs that did not make the change
  window.addEventListener('storage', (e) => {
    if (e.key === null || (e.key === KEY && e.newValue === null)) forget();
    else if (e.key === KEY) {
      state = merge(getProgress(), read(KEY, {}));
      tell();
    } else if (e.key === DRAFTS && e.newValue !== null) {
      if (e.newValue === '{}') typed = {}; // cleared in the other tab
      drafts = { ...read<Record<string, string>>(DRAFTS, {}), ...typed };
      tell();
    }
  });
}

/* ---------- moving to another device by code ---------- */
export const exportCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(getProgress()))));
export function importCode(code: string) {
  const d = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
  if (!d || typeof d.solved !== 'object') throw new Error('Not a progress code');
  const s = getProgress();
  change(merge(s, { ...d, reset: s.reset }));
}

/* ---------- React ---------- */
export const useProgress = () => useSyncExternalStore(subscribe, getProgress, () => NOTHING);
export const useSaveStatus = () =>
  useSyncExternalStore(
    subscribe,
    () => status,
    () => 'guest' as const,
  );
/** Saved text for an editor, or the fallback when there is none. */
export const useDraft = (key: string, fallback = '') =>
  useSyncExternalStore(
    subscribe,
    () => getDraft(key) ?? fallback,
    () => fallback,
  );

/* ---------- reading it ---------- */
export const lessonDone = (s: Progress, id: string) => !!s.lessons[id]?.on;
export const countLessons = (s: Progress, list: { id: string }[]) => list.filter((l) => lessonDone(s, l.id)).length;
export const problemDone = (s: Progress, p: { id: string; site: string }) =>
  p.site === 'us' ? !!s.solved[p.id] : !!s.ext[p.id]?.on;
export function rowDone(s: Progress, row: { type: 'lesson' | 'problem' | 'fix' | 'spoken'; id: string }) {
  switch (row.type) {
    case 'lesson':
      return lessonDone(s, row.id);
    case 'problem':
      return !!s.solved[row.id];
    case 'fix':
      return !!s.ex['fix-' + row.id];
    case 'spoken':
      return !!s.said[row.id];
  }
}
export const isStarred = (s: Progress, id: string) => !!s.star[id]?.on;
/** Everything finished: lessons, our problems, and the ones ticked by hand. */
export const countDone = (s: Progress) =>
  Object.keys(s.solved).length + [...Object.values(s.lessons), ...Object.values(s.ext)].filter((x) => x.on).length;

export type Run = { at: number; ok: 0 | 1; sql: string };
/** The checked answers of one problem, newest first. */
export const runsOf = (s: Progress, id: string): Run[] =>
  Object.entries(s.runs)
    .filter(([key]) => key.startsWith(id + ':'))
    .map(([, run]) => run)
    .sort((a, b) => b.at - a.at);

/* ---------- days and streaks ---------- */
/** The day of a moment where the person is, as "2026-12-29". */
export function dayOf(at: number) {
  const d = new Date(at);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}
export const dayBefore = (day: string, n = 1) => {
  const [y, m, d] = day.split('-').map(Number);
  return dayOf(new Date(y, m - 1, d - n, 12).getTime()); // noon, so that a clock change cannot skip a day
};

/** Things finished on each day. Days from before this was counted are worked out from what is saved. */
export function activity(s: Progress): Record<string, number> {
  const found: Record<string, number> = {};
  const times = [
    ...Object.values(s.solved).map((x) => x.at),
    ...[...Object.values(s.lessons), ...Object.values(s.ext)].filter((x) => x.on).map((x) => x.at),
    ...Object.values(s.said).map((x) => x.at),
    ...Object.values(s.ex),
  ];
  for (const at of times) found[dayOf(at)] = (found[dayOf(at)] ?? 0) + 1;
  for (const [day, n] of Object.entries(s.days)) found[day] = Math.max(found[day] ?? 0, n);
  return found;
}

/** Days in a row up to today. A day that has only just begun does not break it. */
export function streaks(active: Record<string, number>, today: string) {
  let now = 0;
  for (let d = active[today] ? today : dayBefore(today); active[d]; d = dayBefore(d)) now++;
  let best = 0;
  for (const day of Object.keys(active)) {
    if (active[dayBefore(day)]) continue; // not the first day of a run
    let n = 0;
    for (let d = day; active[d]; d = dayBefore(d, -1)) n++;
    best = Math.max(best, n);
  }
  return { now, best };
}
