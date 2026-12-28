import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { DATASETS } from '../content/datasets.ts';
import { FIXES } from '../content/fixes.ts';
import { QUESTIONS } from '../content/questions.ts';

/* Runs every answer, trap and broken query on the real data, in the same SQL worker as the site. */

type Out = { cols: string[]; rows: (string | number | null)[][] };
type Core = { load: (name: string, text: string) => void; run: (sql: string) => Out };
const require = createRequire(import.meta.url);
const SQL = await require('sql.js')();
const code = readFileSync('public/sql/worker.js', 'utf8');
const core: Core = new (new Function(code + '\nreturn SqlCore;')())(SQL);
for (const d of Object.values(DATASETS))
  for (const [name, t] of Object.entries(d.tables)) core.load(name, readFileSync('public/data/' + t.file, 'utf8'));

/** The result as text, close to how lib/engine.ts compares. */
function result(sql: string, ordered?: boolean) {
  const rows = core.run(sql).rows.map((r) => JSON.stringify(r.map((v) => (typeof v === 'number' ? v.toFixed(2) : v))));
  return (ordered ? rows : rows.sort()).join('\n');
}

test('ids are used once', () => {
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, QUESTIONS.length);
  assert.equal(new Set(FIXES.map((f) => f.id)).size, FIXES.length);
});

for (const q of QUESTIONS) {
  test(`problem ${q.id}`, () => {
    const right = result(q.sql, q.ordered);
    assert.ok(right, 'the answer has rows');
    assert.ok(q.so.options[q.so.a], 'the follow-up has a right option');
    const seen = new Map<string, string | undefined>();
    for (const t of q.traps) {
      const wrong = result(t.sql, q.ordered);
      assert.notEqual(wrong, right, 'a trap gives the right answer: ' + t.sql);
      assert.ok(!seen.has(wrong) || (t.when && seen.get(wrong)), 'two traps give the same rows: ' + t.sql);
      seen.set(wrong, t.when);
    }
  });
}

for (const f of FIXES) {
  test(`fix ${f.id}`, () => {
    const q = QUESTIONS.find((x) => x.id === f.id);
    assert.ok(q, 'there is a problem with this id');
    assert.notEqual(result(f.sql, q.ordered), result(q.sql, q.ordered), 'the broken query is right');
  });
}
