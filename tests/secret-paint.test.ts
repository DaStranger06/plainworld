import test from 'node:test';
import assert from 'node:assert/strict';
import { PAINTS, SECRET, THEIRS, YOURS, apart, closest, colour, partners, pour, type Recipe } from '../src/lib/models/secret-paint.ts';

const add = (mix: Recipe, k: number) => mix.map((w, i) => (w * 2 + (i === k ? 1 : 0)) / 3) as Recipe; // two cups of mix, one of a private colour
const near = (a: Recipe, b: Recipe) => a.every((v, i) => Math.abs(v - b[i]) < 1e-9);

test('both sides end with the same paint, whichever colour went in first', () => {
  assert.ok(near(add(THEIRS, 1), SECRET));
  assert.ok(near(add(YOURS, 2), SECRET));
});
test('a snoop never gets below half yellow, and the secret is a third yellow', () => {
  for (let y = 0; y < 12; y++) for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) if (y + a + b) {
    const mix = pour([y, a, b]);
    assert.ok(mix[0] >= 0.5 - 1e-9); assert.ok(Math.abs(mix[0] + mix[1] + mix[2] - 1) < 1e-9);
  }
  assert.ok(SECRET[0] < 0.34);
});
test('every colour has partners, and the best forgery is plainly different by eye', () => {
  for (const p of PAINTS) { const list = partners(p.hex); assert.ok(list.length >= 2, `${p.name}: ${list.length}`); for (const q of list) assert.ok(closest(p.hex, q.hex) >= 0.058); }
});
test('mixing paint darkens, and all six pots look different from each other', () => {
  assert.equal(colour([0, 1, 0], '#2456b8', '#c01f45'), '#2456b8');
  for (const p of PAINTS) for (const q of PAINTS) if (p !== q) assert.ok(apart(p.hex, q.hex) > 0.1, `${p.name} ${q.name}`);
});
