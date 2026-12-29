import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { DATASETS } from '../content/datasets.ts';
import { FIXES } from '../content/fixes.ts';
import { INTERVIEW } from '../content/interview.ts';
import { LISTS } from '../content/practice-lists.ts';
import { QUESTIONS } from '../content/questions.ts';

/* Checks that the practice lists point at things that exist, and runs the queries they print a result for. */

type Core = { load: (name: string, text: string) => void; run: (sql: string) => { rows: unknown[][] } };
const SQL = await createRequire(import.meta.url)('sql.js')();
const core: Core = new (new Function(readFileSync('public/sql/worker.js', 'utf8') + '\nreturn SqlCore;')())(SQL);
for (const d of Object.values(DATASETS))
  for (const [name, t] of Object.entries(d.tables)) core.load(name, readFileSync('public/data/' + t.file, 'utf8'));

const lessons = ['1-start', '2-easy', '3-medium', '4-build', '5-hard', '6-ba']
  .map((f) => readFileSync(`content/course/${f}.md`, 'utf8'))
  .join('\n');
const ids: Record<string, string[]> = {
  lesson: [...lessons.matchAll(/^# (\S+) \|/gm)].map((m) => m[1]),
  problem: QUESTIONS.map((q) => q.id),
  fix: FIXES.map((f) => f.id),
  spoken: INTERVIEW.map((q) => q.id),
};

for (const list of LISTS) {
  const items = list.groups.flatMap((g) => g.items);
  test(`list ${list.id}`, () => {
    assert.equal(new Set(items).size, items.length, 'nothing is in it twice');
    for (const item of [...items, ...list.more]) {
      const [type, id] = item.split(':');
      assert.ok(ids[type]?.includes(id), 'there is no ' + item);
    }
    assert.ok(list.seoText.length <= 160, `the description is ${list.seoText.length} letters`);
  });
  for (const { title, mistake } of list.groups) {
    if (!mistake) continue;
    test(title, () => {
      for (const { sql, rows, value } of [mistake.wrong, mistake.right]) {
        const out = core.run(sql).rows;
        if (value === undefined) assert.equal(out.length, rows);
        else assert.deepEqual(out, [[value]]);
      }
    });
  }
}
test('Business Analyst 25 has 25 questions', () =>
  assert.equal(LISTS.find((l) => l.id === 'business-analyst-25')!.groups.flatMap((g) => g.items).length, 25));
