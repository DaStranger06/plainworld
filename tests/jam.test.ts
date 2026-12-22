import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TUNES, INSTRUMENTS, chord, homeNotes, encode, decode, lengthOf, Copycat } from '../src/data/jam.ts';

test('every tune has eight rising notes from a five-note scale', () => {
  for (const t of TUNES) {
    assert.equal(t.notes.length, 8, t.id);
    assert.deepEqual([...t.notes].sort((a, b) => a - b), t.notes, t.id);
    assert.equal(new Set(t.notes.map((n) => n % 12)).size, 5, t.id);
  }
});

test('every chord reads, and always lights at least two of the eight notes', () => {
  for (const t of TUNES) for (const c of t.form) assert.ok(homeNotes(t, c).length >= 2, `${t.id} ${c}`);
  assert.deepEqual(chord('Bb7').pcs, [10, 2, 5, 8]);
});

test('a note survives the trip to the room, inside the range the worker allows', () => {
  const src = readFileSync(new URL('../worker/src/hangout.js', import.meta.url), 'utf8');
  const max = Number(src.match(/jam: (\d+)/)![1]);
  for (let t = 0; t < TUNES.length; t++) for (let i = 0; i < INSTRUMENTS.length; i++) for (let n = 0; n < 8; n++) {
    const v = encode(t, i, n);
    assert.ok(v < max); assert.deepEqual(decode(v), { tune: t, inst: i, n });
  }
});

test('one time round a tune stays under a minute', () => { for (const t of TUNES) assert.ok(lengthOf(t) < 60, t.id); });

test('the memory game grows on a right answer, repeats on a miss, then gets shorter, and ends', () => {
  const g = new Copycat(4);
  assert.equal(g.phrase.length, 2);
  const right = () => { let r = ''; for (const n of [...g.phrase]) r = g.play(n); return r; };
  assert.equal(right(), 'grew'); assert.equal(g.phrase.length, 3);
  const wrong = () => g.play((g.phrase[g.at] + 1) % 8);
  assert.equal(wrong(), 'again'); assert.equal(g.phrase.length, 3);
  assert.equal(wrong(), 'shorter'); assert.equal(g.phrase.length, 2);
  assert.equal(wrong(), 'again'); assert.equal(wrong(), 'again'); assert.equal(g.phrase.length, 2);
  assert.equal(right(), 'grew'); assert.equal(right(), 'grew'); assert.equal(right(), 'done');
  assert.ok(g.phrase.every((n) => n >= 0 && n < 8));
});
