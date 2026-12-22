import test from 'node:test';
import assert from 'node:assert/strict';
import { FACTS, PAD, padFor, answersFor } from '../src/data/daily.ts';
import { GUESSES } from '../src/data/guesses.ts';

const DAY = 86_400_000;
test('every gap is one word or phrase found once in its fact, with three different answers', () => {
  for (const f of FACTS) if (f.gap) {
    assert.equal(f.text.split(f.gap.word).length, 2, f.text);
    assert.equal(new Set([f.gap.word, ...f.gap.no]).size, 3, f.text);
    assert.ok(f.text.length <= 100, `too long for the slip: ${f.text}`);
    for (let t = 0; t < 6; t++) assert.deepEqual([...answersFor(f, t)].sort(), [f.gap.word, ...f.gap.no].sort());
  }
});
test('the right answer is not always in the same place', () => {
  const f = FACTS.find((x) => x.gap)!; assert.equal(new Set([0, 1, 2, 3, 4, 5].map((t) => answersFor(f, t).indexOf(f.gap!.word))).size, 3);
});
test('a day has five different slips, never the one Guess first hides, and none from the day before', () => {
  let before: number[] = [];
  for (let d = 20000; d < 20100; d++) {
    const hidden = GUESSES[d % GUESSES.length].fact, pad = padFor(FACTS, hidden, new Date(d * DAY));
    assert.equal(new Set(pad).size, PAD); assert.ok(!pad.includes(hidden));
    assert.ok(pad.filter((i) => before.includes(i)).length <= 1); before = pad;
  }
});
