import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import type { Progress, Remote } from '../lib/progress.ts';

/* Saving progress to the account, with a pretend browser storage and a pretend account. Run with: npm test */

const KEY = 'sqlprep:v1';
const box = new Map<string, string>();
const page = new EventTarget();
Object.assign(globalThis, {
  window: page,
  localStorage: {
    getItem: (k: string) => box.get(k) ?? null,
    setItem: (k: string, v: string) => void box.set(k, v),
    removeItem: (k: string) => void box.delete(k),
  },
});

/** What another tab does: change the storage, after which the browser tells this tab. */
function otherTab(key: string, value: unknown) {
  if (value === null) box.delete(key);
  else box.set(key, JSON.stringify(value));
  page.dispatchEvent(Object.assign(new Event('storage'), { key, newValue: value === null ? null : box.get(key) }));
}

import { daily } from '../lib/daily.ts';
const { activity, connect, dayOf, disconnect, flush, getProgress, getDraft, mark, runsOf, saveRun, setDraft, streaks } =
  await import('../lib/progress.ts');
const solve = (id: string) => mark('solved', id, { at: Date.now(), help: 0 });
const ids = (p: unknown) => Object.keys((p as Progress | undefined)?.solved ?? {}).sort();
const solved = (...list: string[]) => ({ solved: Object.fromEntries(list.map((id) => [id, { at: 1, help: 0 }])) });

/** An account that lets a test do something while it is loading or saving. */
function account(during: { load?: () => void; save?: () => void } = {}) {
  const once = (part: 'load' | 'save') => {
    const f = during[part];
    during[part] = undefined;
    f?.();
  };
  const a = {
    data: undefined as unknown,
    async load() {
      const then = a.data;
      await null;
      once('load');
      return then;
    },
    async save(p: Progress) {
      const copy = JSON.parse(JSON.stringify(p));
      await null;
      once('save');
      a.data = copy;
    },
  };
  return a satisfies Remote & { data: unknown };
}

beforeEach(() => {
  disconnect();
  box.clear();
});

test('a problem solved while the account loads is kept', async () => {
  solve('a');
  const to = account({ load: () => solve('b') });
  await connect(to);
  assert.deepEqual(ids(getProgress()), ['a', 'b']);
  assert.deepEqual(ids(to.data), ['a', 'b']);
});

test('signing out first saves a problem solved during the last save', async () => {
  const to = account();
  await connect(to);
  solve('a');
  const save = to.save;
  let first = true;
  to.save = async (p) => {
    await save(p);
    if (first) solve('b');
    first = false;
  };
  assert.equal(await flush(), true);
  assert.deepEqual(ids(to.data), ['a', 'b']);
});

test('guest progress joins what the account already has', async () => {
  solve('guest');
  const to = account();
  to.data = solved('before');
  await connect(to);
  assert.deepEqual(ids(getProgress()), ['before', 'guest']);
});

test('signing out while the account loads brings nothing back', async () => {
  const to = account({ load: disconnect });
  to.data = solved('private');
  await connect(to);
  assert.deepEqual(ids(getProgress()), []);
  assert.equal(box.has(KEY), false);
});

test('an account that fails loses nothing here', async () => {
  solve('a');
  await connect({ load: () => Promise.reject(new Error('offline')), save: async () => {} });
  assert.deepEqual(ids(getProgress()), ['a']);
  assert.equal(await flush(), false);
});

test('two tabs keep each other’s progress', () => {
  solve('mine');
  box.set(KEY, JSON.stringify(solved('theirs'))); // saved there, and this tab has not heard of it yet
  solve('mine too');
  assert.deepEqual(ids(getProgress()), ['mine', 'mine too', 'theirs'].sort());
  otherTab(KEY, solved('later'));
  assert.ok(ids(getProgress()).includes('later'));
});

test('signing out in another tab clears this one', () => {
  solve('a');
  setDraft('x', 'SELECT 1');
  otherTab(KEY, null);
  assert.deepEqual(ids(getProgress()), []);
  assert.equal(getDraft('x'), undefined);
});

test('typing in another tab does not undo what is typed here', () => {
  setDraft('aov', 'SELECT 1');
  // a tab that has not seen our draft yet saves its own list
  otherTab('sqlprep:drafts', { joins: 'SELECT 2' });
  assert.equal(getDraft('aov'), 'SELECT 1');
  assert.equal(getDraft('joins'), 'SELECT 2');
  setDraft('aov', 'SELECT 3');
  assert.deepEqual(JSON.parse(box.get('sqlprep:drafts')!), { joins: 'SELECT 2', aov: 'SELECT 3' });
  otherTab('sqlprep:drafts', {});
  assert.equal(getDraft('aov'), undefined);
});

test('days, streaks and checked answers', () => {
  otherTab(KEY, null); // start from nothing
  const active = { '2026-02-27': 1, '2026-02-28': 2, '2026-03-01': 1, '2026-03-05': 1, '2026-03-06': 1 };
  assert.deepEqual(streaks(active, '2026-03-06'), { now: 2, best: 3 });
  assert.deepEqual(streaks(active, '2026-03-07'), { now: 2, best: 3 }, 'today has only just begun');
  assert.deepEqual(streaks(active, '2026-03-08'), { now: 0, best: 3 });
  const today = dayOf(Date.now());
  saveRun('aov', 'SELECT 1', false);
  assert.equal(activity(getProgress())[today], undefined, 'a wrong answer does not count');
  for (let i = 0; i < 120; i++) mark('runs', `old:${i}`, { at: i, ok: 0, sql: '' });
  assert.equal(Object.keys(getProgress().runs).length, 100);
  assert.equal(runsOf(getProgress(), 'aov').length, 1, 'the newest are kept');
  mark('said', 'say-no', { at: Date.now(), n: 0, of: 4 });
  mark('said', 'say-no', { at: Date.now(), n: 1, of: 4 });
  assert.equal(activity(getProgress())[today], 1);
});

test('the question of the day changes every day and comes round to all', () => {
  const all = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
  const days = ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'];
  assert.equal(new Set(days.map((d) => daily(all, d).id)).size, 4);
});
