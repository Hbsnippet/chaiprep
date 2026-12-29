import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEETCODE_COMPANIES } from '../content/leetcode-companies.ts';
import { LEETCODE_PREMIUM } from '../content/leetcode-premium.ts';
import { LINTCODE } from '../content/lintcode.ts';
import { NOWCODER, NOWCODER_BASICS } from '../content/nowcoder.ts';
import { TOPIC_GROUPS, TOPICS } from '../content/topics.ts';
import { companiesOf } from '../lib/companies.ts';
import { readFileSync } from 'node:fs';

/* Checks the lists of problems on other sites. */

const others = readFileSync('content/other-sites.ts', 'utf8');
const slugs = [...others.matchAll(/^\["([^"]+)"/gm)].map((m) => m[1]);

test('every free match exists', () => {
  const keys = new Set([
    ...[...NOWCODER, ...NOWCODER_BASICS].map(([key]) => key),
    ...LINTCODE.map(([id]) => `lint:${id}`),
  ]);
  for (const [slug, , , , similar, datalemur] of LEETCODE_PREMIUM) {
    if (similar) assert.ok(keys.has(similar), `${slug}: there is no ${similar}`);
    if (datalemur) assert.ok(slugs.includes(datalemur), `${slug}: there is no ${datalemur}`);
  }
});
test('nothing is listed twice', () => {
  const premium = LEETCODE_PREMIUM.map(([slug]) => slug);
  assert.equal(new Set([...premium, ...slugs]).size, premium.length + slugs.length);
  const ids = [...NOWCODER, ...NOWCODER_BASICS].map(([, id]) => id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(LINTCODE.map(([id]) => id)).size, LINTCODE.length);
  for (const id of ids) assert.match(id, /^[0-9a-f]{32}$/);
});
test('a FAANG question counts for Google', () => {
  assert.ok(companiesOf('FAANG').includes('Google'));
  assert.deepEqual(companiesOf('Facebook'), ['Meta']);
  assert.deepEqual(companiesOf(), []);
});
test('company names belong to problems in the list', () => {
  const all = new Set([...LEETCODE_PREMIUM.map(([slug]) => slug), ...slugs]);
  for (const slug of Object.keys(LEETCODE_COMPANIES)) assert.ok(all.has(slug), `there is no ${slug}`);
});
test('every topic is in one group', () => {
  assert.deepEqual(TOPIC_GROUPS.flatMap((g) => g.topics).sort(), Object.keys(TOPICS).sort());
});
