import test from 'node:test';
import assert from 'node:assert/strict';
import { beatMs, chain, FULL, NOTES, RAIL, sheer, STARS, starAt, starNote, TUNE } from '../src/lib/sleep.ts';

test('a finger finds the star it is near, and nothing in empty sky', () => {
  STARS.forEach((s, i) => assert.equal(starAt({ x: s.x + 2, y: s.y - 2 }), i)); assert.equal(starAt({ x: 700, y: 98 }), -1);
});
test('stars keep clear of the moon and the window bars', () => {
  for (const s of STARS) { assert.ok(Math.hypot(s.x - 700, s.y - 98) > 28); assert.ok(Math.abs(s.x - 650) > 5 && Math.abs(s.y - 160) > 5); }
});
test('a chain never visits a star twice, and notes stay on the scale', () => {
  const c = chain(3, 5); assert.equal(c.length, 5); assert.equal(new Set(c).size, 5); STARS.forEach((_, i) => assert.ok(NOTES.includes(starNote(i))));
});
test('closed curtains meet in the middle; open ones clear the glass', () => {
  const edge = (side: -1 | 1, a: number) => Number(sheer(side, a).body.match(/H([\d.]+)/)![1]);
  assert.ok(edge(-1, 1) >= edge(1, 1)); assert.ok(edge(-1, 0) < 565 && edge(1, 0) > 735); assert.ok(RAIL.left < RAIL.right);
});
test('the music box holds its beat, then slows as the spring runs out', () => {
  assert.equal(beatMs(FULL), beatMs(20)); assert.ok(beatMs(1) > beatMs(6) && beatMs(6) > beatMs(12)); assert.ok(beatMs(1) < 1600);
  assert.equal(TUNE.reduce((s, n) => s + n.beats, 0) % 3, 1); // one beat of pick-up, then whole bars of three
});
