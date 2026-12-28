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
  /** solved lesson exercises */
  ex: Record<string, number>;
  /** when the person last cleared everything */
  reset: number;
};
type Part = Exclude<keyof Progress, 'reset'>;
export type Remote = { load: () => Promise<unknown>; save: (data: Progress) => Promise<void> };
export type SaveStatus = 'guest' | 'connecting' | 'account' | 'failed';

// These names are in visitors' browsers already. Changing one loses their progress.
const KEY = 'sqlprep:v1';
const DRAFTS = 'sqlprep:drafts';

const PARTS: Part[] = ['solved', 'so', 'seen', 'lessons', 'said', 'tries', 'ext', 'star', 'ex'];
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
        to[id] = part === 'tries' ? Math.max(+p, +q) : Math.min(+p, +q);
      else to[id] = p.at >= q.at ? p : q;
    }
  }
  return out;
}

/* ---------- state ---------- */
const NOTHING = empty(); // what the server renders: a guest who has done nothing yet
let state: Progress | null = null;
let drafts: Record<string, string> | null = null;
let remote: Remote | null = null;
let status: SaveStatus = 'guest';
let timer: ReturnType<typeof setTimeout> | undefined;
let saving = false;
let again = false;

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
  try {
    const to = remote;
    state = merge(getProgress(), (await to.load()) || {});
    write(KEY, state);
    await to.save(state);
    if (remote) status = 'account';
  } catch {
    if (remote) status = 'failed';
  }
  saving = false;
  tell();
  if (again) {
    again = false;
    void push();
  }
}

function change(next: Progress) {
  state = next;
  write(KEY, state);
  clearTimeout(timer);
  timer = setTimeout(push, 800);
  tell();
}

/* ---------- changing it ---------- */
export function mark<P extends Part>(part: P, id: string, value: Progress[P][string]) {
  const s = getProgress();
  change({ ...s, [part]: { ...s[part], [id]: value } });
}
export const flag = (part: 'lessons' | 'ext' | 'star', id: string, on: boolean) =>
  mark(part, id, { at: Date.now(), on: on ? 1 : 0 });
export const saveSpoken = (id: string, n: number, of: number) => mark('said', id, { at: Date.now(), n, of });

export const getDraft = (key: string): string | undefined => getDrafts()[key];
export function setDraft(key: string, value: string) {
  drafts = { ...getDrafts(), [key]: value };
  write(DRAFTS, drafts);
  tell();
}

export function clearProgress() {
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
  clearTimeout(timer);
  while (saving) await new Promise((r) => setTimeout(r, 100));
  await push();
  return status === 'account';
}
/** After signing out: back to a guest with nothing saved here, in case the device is shared. */
export function disconnect() {
  remote = null;
  clearTimeout(timer);
  status = 'guest';
  state = empty();
  drafts = {};
  write(KEY, state);
  write(DRAFTS, drafts);
  tell();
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
export const isStarred = (s: Progress, id: string) => !!s.star[id]?.on;
/** Everything finished: lessons, our problems, and the ones ticked by hand. */
export const countDone = (s: Progress) =>
  Object.keys(s.solved).length + [...Object.values(s.lessons), ...Object.values(s.ext)].filter((x) => x.on).length;
