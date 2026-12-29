import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DSA_START } from '../content/dsa-start.ts';
import { readDsa, type DsaData } from '../lib/dsa-rows.ts';

/* Checks the DSA list and the free questions that open instead of Premium ones. */

const json = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
const data: DsaData = { ...json('content/dsa.json'), free: json('content/dsa-free.json') };
const all = readDsa(data);
const byId = new Map(all.map((p) => [p.id, p]));

test('nothing is listed twice', () => assert.equal(byId.size, all.length));
test('every free match is for a Premium problem, and is free itself', () => {
  for (const [slug, [site, target]] of Object.entries(data.free)) {
    assert.ok(byId.get(`lc:${slug}`)?.premium, slug);
    if (site === 'lc') assert.equal(byId.get(`lc:${target}`)?.premium, false, `${slug}: ${target}`);
    else assert.equal(typeof target, 'number');
  }
});
test('the starter questions are free and there once', () => {
  assert.equal(new Set(DSA_START).size, DSA_START.length);
  for (const slug of DSA_START) assert.equal(byId.get(`lc:${slug}`)?.premium, false, slug);
});
test('no SQL problem is in the DSA list', () => {
  const sql = readFileSync('content/other-sites.ts', 'utf8') + readFileSync('content/leetcode-premium.ts', 'utf8');
  for (const [, slug] of sql.matchAll(/^\["([^"]+)"/gm)) assert.ok(!byId.has(`lc:${slug}`), slug);
});
test('links', () => {
  assert.equal(byId.get('lc:two-sum')!.href, 'https://leetcode.com/problems/two-sum/');
  assert.equal(byId.get('lc:meeting-rooms-ii')!.href, 'https://www.lintcode.com/problem/919/');
});
