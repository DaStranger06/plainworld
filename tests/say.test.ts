import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAY, SHOWS, GROUPS, answersTo } from '../src/data/say.ts';
import { newKey, keyFrom, linkTo, roomName } from '../src/lib/hangout-private.ts';

const worker = readFileSync(new URL('../worker/src/hangout.js', import.meta.url), 'utf8');
test('the worker knows how many lines and shows there are', () => {
  assert.equal(Number(worker.match(/const SAY = (\d+)/)![1]), SAY.length);
  assert.equal(Number(worker.match(/const SHOWS = (\d+)/)![1]), SHOWS.length);
});
test('every answer exists, no line answers itself, ids are unique', () => {
  assert.equal(new Set(SAY.map((l) => l.id)).size, SAY.length);
  SAY.forEach((l, i) => { assert.equal(answersTo(i).length, (l.a ?? []).length, l.id); assert.ok(!answersTo(i).includes(i) || ['hi'].includes(l.id), l.id); assert.ok(GROUPS.some((g) => g.id === l.g)); });
});
test('booth keys are random, travel in the link and are checked', () => {
  const keys = new Set(Array.from({ length: 200 }, newKey)); assert.equal(keys.size, 200);
  for (const k of keys) { assert.match(k, /^[A-Za-z0-9_-]{22}$/); assert.equal(keyFrom(new URL(linkTo(k, 'https://x.test/hangout/?a=1#old')).hash), k); }
  assert.equal(keyFrom('#r=short'), ''); assert.equal(keyFrom('#main'), '');
  const k = newKey(); assert.equal(roomName(k), roomName(k));
});
