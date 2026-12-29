import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL, COFFEE, MAPS, RESULTS, SEATS, SIZE, TEA, VOTES, add, areaWords, drop, has, homes, join, joined, lines, mapWords, nextWords, open, resultOf, seats, share, winner } from '../src/lib/models/voting-map.ts';

test('the town has nine tea votes and six coffee votes', () => { assert.equal(TEA, 9); assert.equal(COFFEE, 6); assert.equal(VOTES.length, ALL); });
test('every map is three joined areas of five that cover each home once', () => {
  assert.equal(new Set(MAPS.map((m) => [...m].sort((a, b) => a - b).join())).size, MAPS.length);
  for (const m of MAPS) {
    assert.equal(m.length, SEATS); assert.equal(m.reduce((a, b) => a | b), 2 ** ALL - 1); assert.equal(m.reduce((a, b) => a + b), 2 ** ALL - 1);
    for (const a of m) { assert.equal(homes(a).length, SIZE); assert.ok(joined(a)); }
  }
});
test('the same votes give three results, each with several maps, and straight rows give tea everything', () => {
  const count = RESULTS.map((_, r) => MAPS.filter((m) => resultOf(m) === r).length);
  assert.ok(MAPS.every((m) => resultOf(m) >= 0)); assert.ok(count.every((n) => n >= 10), count.join());
  assert.equal(resultOf([0b11111, 0b11111 << 5, 0b11111 << 10]), 0);
});
test('a visitor can never get stuck: from every reachable drawing there is a home that can join', () => {
  const seen = new Set<string>(); let ends = 0;
  const walk = (done: number[], cur: number) => {
    const key = [...done].sort((a, b) => a - b).join() + '|' + cur; if (seen.has(key)) return; seen.add(key);
    if (homes(cur).length === SIZE) { done = [...done, cur]; cur = 0; }
    if (done.length === SEATS) { ends++; assert.ok(open(done.slice(0, 2), done[2]).length); return; }
    const can = VOTES.map((_, i) => i).filter((i) => !has(cur, i) && !done.some((a) => has(a, i)) && join(done, cur, i) === 'yes');
    assert.ok(can.length, `stuck at ${key}`); can.forEach((i) => walk(done, add(cur, i)));
  };
  walk([], 0); assert.ok(ends > 0);
});
test('joining and rubbing out', () => {
  assert.equal(join([], add(0, 0), 14), 'far'); assert.equal(join([], 0, 7), 'yes');
  // A wall down the second column would shut in the three homes of the first.
  assert.equal(join([], add(add(0, 1), 6), 11), 'cut'); assert.equal(join([], add(add(0, 1), 6), 0), 'yes');
  assert.equal(drop(add(add(add(0, 0), 1), 2), 2), add(add(0, 0), 1)); assert.equal(drop(add(add(add(0, 0), 1), 2), 1), 0); assert.equal(drop(add(0, 0), 0), 0);
});
test('sharing by votes gives tea 2 and coffee 1, and always hands out every seat', () => {
  assert.deepEqual(share([TEA, COFFEE]), [2, 1]); assert.deepEqual(share([15, 0]), [3, 0]);
  for (let t = 0; t <= 15; t++) assert.equal(share([t, 15 - t]).reduce((a, b) => a + b), 3);
});
test('lines follow the areas', () => {
  assert.equal(lines([]), ''); // no areas, no lines
  assert.equal((lines([add(0, 0)]).match(/M/g) ?? []).length, 4);
  // Straight rows: 16 around the outside and 10 between.
  assert.equal((lines([0b11111, 0b11111 << 5, 0b11111 << 10]).match(/M/g) ?? []).length, 26);
});
test('the words match the counts', () => {
  for (const m of MAPS) {
    const text = mapWords(m, false), tea = seats(m, 'tea');
    assert.ok(text.startsWith(tea === 3 ? 'Tea wins every seat' : tea === 2 ? 'Tea wins 2 seats to 1' : 'Coffee wins 2 seats to 1'));
    for (const a of m) assert.match(areaWords(a, 2), new RegExp(`^${winner(a) === 'tea' ? 'Tea' : 'Coffee'} wins this area, [345] votes to [012]\\.`));
  }
  assert.match(nextWords([true, false, false]), /coffee win/); assert.match(nextWords([false, true, true]), /coffee with nothing/); assert.match(nextWords([true, false, true]), /2 to 1/); assert.match(nextWords([true, true, true]), /small map/);
});
