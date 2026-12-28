import { useSyncExternalStore } from 'react';
import { getProgress, setDraft } from '@/lib/progress';
import { shuffle } from '@/lib/text';
import type { Question, Role, SpokenQuestion } from '@/lib/types';

/* A mock round: three SQL questions and two spoken ones. It is saved in the browser, so a reload does not end it. */

export const ROUND = 40 * 60_000;
/** SQL: right, wrong or not checked. Spoken: points covered, out of how many. */
export type MockItem =
  { id: string; t: 'q'; res: boolean | null } | { id: string; t: 'say'; res: [n: number, of: number] | null };
export type Mock = { r: Role; end: number; i: number; items: MockItem[]; over?: 1 };

const KEY = 'sqlprep:mock';
let mock: Mock | null | undefined;
const listeners = new Set<() => void>();

function get(): Mock | null {
  if (mock === undefined) {
    try {
      mock = JSON.parse(localStorage.getItem(KEY) || 'null') as Mock | null;
    } catch {
      mock = null;
    }
  }
  return mock;
}
export function setMock(next: Mock | null) {
  mock = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((f) => f());
}
/** undefined while the page is still loading */
export const useMock = () =>
  useSyncExternalStore<Mock | null | undefined>(
    (f) => {
      listeners.add(f);
      return () => void listeners.delete(f);
    },
    get,
    () => undefined,
  );

export function updateItem(id: string, change: (item: MockItem) => MockItem) {
  const m = get();
  if (m) setMock({ ...m, items: m.items.map((x) => (x.id === id ? change(x) : x)) });
}

export const mockDraft = (id: string) => 'mock-' + id;

/** Questions the person has not solved come first. */
export function startMock(role: Role, questions: Question[], spoken: SpokenQuestion[]) {
  const s = getProgress();
  const fresh = <T extends { id: string; role: Role[] }>(list: T[], done: Record<string, unknown>) => {
    const mixed = shuffle(list.filter((q) => q.role.includes(role)));
    return [...mixed.filter((q) => !done[q.id]), ...mixed.filter((q) => done[q.id])];
  };
  const pool = fresh(questions, s.solved);
  const at = (level: number) => pool.filter((q) => q.level === level);
  const sql = role === 'ba' ? [at(1)[0], at(2)[0], at(2)[1]] : [at(1)[0], at(2)[0], at(3)[0]];
  const says = fresh(spoken, s.said);
  const second = says.find((x) => x.kind !== says[0].kind)!;

  sql.forEach((q) => setDraft(mockDraft(q.id), ''));
  const q = (x: Question): MockItem => ({ id: x.id, t: 'q', res: null });
  const say = (x: SpokenQuestion): MockItem => ({ id: x.id, t: 'say', res: null });
  setMock({
    r: role,
    end: Date.now() + ROUND,
    i: 0,
    items: [q(sql[0]), say(says[0]), q(sql[1]), q(sql[2]), say(second)],
  });
}
