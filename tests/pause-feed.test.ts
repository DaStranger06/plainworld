import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FACTS } from '../src/data/daily.ts';
import { contrast } from '../src/data/games/worlds.ts';
import { BEST, CONTROLS, FALL, FIRST, INK, NEXT, TOPICS, found, outcome, rank, serve, shuffle, type Seen } from '../src/lib/models/pause-feed.ts';

const texts = TOPICS.map((t) => t.lines ?? t.facts!.map((i) => FACTS[i].text));

test('posts are about the same length, so a long pause is not just a long read', () => {
  for (const list of texts) for (const p of list) assert.ok(p.length >= 44 && p.length <= 68, `${p.length}: ${p}`);
  const avg = texts.map((l) => l.reduce((n, p) => n + p.length, 0) / l.length);
  assert.ok(Math.max(...avg) / Math.min(...avg) < 1.15, avg.join(' '));
});
test('every topic has enough different posts, and no post sits in two topics', () => {
  for (const list of texts) assert.ok(list.length >= 4);
  assert.equal(new Set(texts.flat()).size, texts.flat().length);
});
test('the feed serves more of whatever held the reader longest', () => {
  for (let run = 0; run < 500; run++) {
    const seen: Seen[] = shuffle(TOPICS.map((_, i) => i)).map((topic) => ({ topic, secs: Math.random() * 10 }));
    const [a, b, c] = [...seen].sort((x, y) => y.secs - x.secs).map((s) => s.topic), got = serve(seen);
    assert.equal(got.length, NEXT); assert.deepEqual(rank(seen).slice(0, 3), [a, b, c]);
    assert.deepEqual([a, b, c].map((t) => got.filter((g) => g === t).length), [3, 2, 1]);
    for (let i = 1; i < got.length; i++) assert.notEqual(got[i], got[i - 1]);
  }
  assert.equal(FIRST, TOPICS.length);
});
test('the sentence names the right topic and admits a close call', () => {
  const seen = [1, 1, 6.24, 1, 1].map((secs, topic) => ({ topic, secs }));
  assert.match(found(seen), /longest on food, 6\.2 seconds, so/); assert.match(found(seen.map((s) => ({ ...s, secs: s.topic === 0 ? 6 : s.secs }))), /by a hair/);
});
test('Mozilla figures, and exactly that many of the hundred fall', () => {
  assert.deepEqual(CONTROLS.map((c) => c.stops), [12, 11, 29, 43]); assert.equal(BEST.stops, 43);
  assert.match(outcome(CONTROLS[1]), /11 of 100 stopped, 89 still came/); assert.equal(new Set(FALL).size, 100);
});
test('the ink reads on every topic colour', () => { for (const t of TOPICS) assert.ok(contrast(t.hex, INK) >= 4.5, t.name); });
