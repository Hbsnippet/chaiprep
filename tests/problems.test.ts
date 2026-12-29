import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEETCODE_PREMIUM } from '../content/leetcode-premium.ts';
import { NOWCODER, NOWCODER_BASICS } from '../content/nowcoder.ts';
import { companiesOf } from '../lib/companies.ts';
import { readFileSync } from 'node:fs';

/* Checks the lists of problems on other sites. */

const others = readFileSync('content/other-sites.ts', 'utf8');
const slugs = [...others.matchAll(/^\["([^"]+)"/gm)].map((m) => m[1]);

test('every free match exists', () => {
  const keys = new Set([...NOWCODER, ...NOWCODER_BASICS].map(([key]) => key));
  for (const [slug, , , , nowcoder, datalemur] of LEETCODE_PREMIUM) {
    if (nowcoder) assert.ok(keys.has(nowcoder), `${slug}: there is no ${nowcoder}`);
    if (datalemur) assert.ok(slugs.includes(datalemur), `${slug}: there is no ${datalemur}`);
  }
});
test('nothing is listed twice', () => {
  const premium = LEETCODE_PREMIUM.map(([slug]) => slug);
  assert.equal(new Set([...premium, ...slugs]).size, premium.length + slugs.length);
  const ids = [...NOWCODER, ...NOWCODER_BASICS].map(([, id]) => id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[0-9a-f]{32}$/);
});
test('a FAANG question counts for Google', () => {
  assert.ok(companiesOf({ company: 'FAANG' }).includes('Google'));
  assert.deepEqual(companiesOf({ company: 'Uber' }), ['Uber']);
  assert.deepEqual(companiesOf({}), []);
});
