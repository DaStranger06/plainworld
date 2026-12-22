import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scale, triad, chordIn, LOOP, lowest, COUNT, hertz, type Mode } from '../src/lib/models/keyboard.ts';
const names = (r: number, m: Mode) => scale(r, m).map((x) => x.name).join(' ');

test('scales match the guide, with the right sharps and flats', () => {
  assert.equal(names(0, 'major'), 'C D E F G A B C');
  assert.equal(names(7, 'major'), 'G A B C D E F♯ G');
  assert.equal(names(5, 'major'), 'F G A B♭ C D E F');
  assert.equal(names(9, 'minor'), 'A B C D E F G A');
  assert.equal(names(0, 'minor'), 'C D E♭ F G A♭ B♭ C');
});
test('every scale uses each letter once and fits on the keys shown', () => {
  for (const m of ['major', 'minor'] as Mode[]) for (let r = 0; r < 12; r++) {
    const s = scale(r, m); assert.equal(new Set(s.slice(0, 7).map((x) => x.name[0])).size, 7);
    assert.equal(s[7].n - s[0].n, 12); assert.ok(s[0].n >= lowest(r) && s[7].n < lowest(r) + COUNT);
    const NAT: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    for (const x of s) assert.equal((NAT[x.name[0]] + (x.name[1] === '♯' ? 1 : x.name[1] === '♭' ? -1 : 0) + 12) % 12, x.n % 12, `${r} ${m} ${x.name}`);
  }
});
test('chords: one semitone apart, and the pop loop in C and G', () => {
  assert.deepEqual(triad(0, 'major').map((x) => x.name), ['C', 'E', 'G']);
  assert.equal(triad(0, 'major')[1].n - triad(0, 'minor')[1].n, 1);
  assert.equal(LOOP.map((c) => chordIn(0, c.deg).name).join(' '), 'C G Am F');
  assert.equal(LOOP.map((c) => chordIn(7, c.deg).name).join(' '), 'G D Em C');
  for (let r = 0; r < 12; r++) for (const c of LOOP) for (const x of chordIn(r, c.deg).notes) assert.ok(x.n >= lowest(r) && x.n < lowest(r) + COUNT);
  assert.ok(Math.abs(hertz(60) - 261.63) < 0.01 && hertz(81) === 880);
});
