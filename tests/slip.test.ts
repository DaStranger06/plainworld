import test from 'node:test';
import assert from 'node:assert/strict';
import { FACTS, answersFor } from '../src/data/daily.ts';
import { freshFacts, keepFacts, readFacts } from '../src/lib/slip.ts';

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
test('an answered fact is not offered again until every one is answered', () => {
  const first = freshFacts(FACTS, []); assert.ok(first.length >= 120);
  keepFacts([]);
  const met = new Set<number>();
  for (let left = first; left.length; left = freshFacts(FACTS, readFacts())) { assert.ok(!met.has(left[0])); met.add(left[0]); keepFacts([...readFacts(), left[0]]); }
  assert.equal(met.size, first.length);
});
test('no strange fact is written twice', () => { assert.equal(new Set(FACTS.map((f) => f.text)).size, FACTS.length); });
