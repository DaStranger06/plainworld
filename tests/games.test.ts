import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../src/lib/games/rand.ts';
import { makeSplit, count, broken } from '../src/lib/games/split.ts';
import { makePuzzle } from '../src/lib/games/quartets.ts';
import { GROUPS, CLASH } from '../src/data/games/quartets.ts';
import { EVENTS } from '../src/data/games/events.ts';
import { CARDS } from '../src/data/games/myths.ts';
import { BALLPARK } from '../src/data/games/ballpark.ts';
import { MASSES } from '../src/data/games/masses.ts';
import { pairs, judge, tilt, pile } from '../src/lib/games/balance.ts';
import { WORLDS, contrast } from '../src/data/games/worlds.ts';

test('Even split puzzles have exactly one answer and the answer follows the rules', () => {
  for (let d = 0; d < 40; d++) {
    const { start, answer } = makeSplit(rng(`t${d}`));
    assert.equal(count(start.slice()), 1);
    assert.equal(broken(answer).size, 0);
    start.forEach((c, i) => c != null && assert.equal(c, answer[i]));
  }
});

test('Quartets never puts a word in two chosen groups, and never pairs clashing groups', () => {
  const bad = new Set(CLASH.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]));
  for (let d = 0; d < 500; d++) {
    const p = makePuzzle(GROUPS, CLASH, rng(`q${d}`));
    assert.equal(p.tiles.length, 16);
    assert.equal(new Set(p.tiles.map((w) => w.toLowerCase())).size, 16);
    for (const g of p.groups) for (const w of g.words) for (const h of p.groups) {
      if (h === g) continue;
      const full = GROUPS.find((x) => x.name === h.name)!;
      assert.ok(!full.words.map((x) => x.toLowerCase()).includes(w.toLowerCase()), `${w} also fits ${h.name}`);
      assert.ok(!bad.has(`${g.name}|${h.name}`));
    }
  }
});

test('Quartets groups all name real clash partners', () => {
  const names = new Set(GROUPS.map((g) => g.name));
  for (const [a, b] of CLASH) { assert.ok(names.has(a), a); assert.ok(names.has(b), b); }
  for (const g of GROUPS) assert.ok(g.words.length >= 4, g.name);
});

test('Game pools are large, unique and sourced', () => {
  for (const [name, list, key] of [['myths', CARDS, 's'], ['ballpark', BALLPARK, 'q'], ['events', EVENTS, 'e']] as const) {
    const keys = (list as any[]).map((x) => x[key]);
    assert.equal(new Set(keys).size, keys.length, `${name} has duplicates`);
    assert.ok(keys.length >= 70, `${name} too small`);
    for (const x of list as any[]) assert.match(x.url, /^https:\/\//);
  }
});

test('Quartets never hides a second group of four among the tiles', () => {
  for (let d = 0; d < 200; d++) {
    const p = makePuzzle(GROUPS, CLASH, rng(`f${d}`));
    const tiles = new Set(p.tiles.map((w) => w.toLowerCase())), names = new Set(p.groups.map((g) => g.name));
    for (const g of GROUPS) if (!names.has(g.name)) assert.ok(g.words.filter((w) => tiles.has(w.toLowerCase())).length < 4, g.name);
  }
});

test('Balance has at least 100 fair pairs, and the true answer always sits level', () => {
  const all = pairs(MASSES);
  assert.ok(all.length >= 100, String(all.length));
  assert.equal(new Set(all.map((p) => p.id)).size, all.length);
  for (const p of all) {
    assert.ok(p.lo <= p.n && p.n <= p.hi, p.id);
    assert.equal(judge(p, p.n), 'level'); assert.equal(tilt(p, p.n), 0);
    assert.ok(tilt(p, 0) < 0 && tilt(p, p.hi * 2 + 1) > 0, p.id);
  }
  for (const m of MASSES) { assert.ok(m.lo <= m.hi, m.one); assert.match(m.url, /^https:/); }
});

test('Balance piles hold every weight and stay on the pan', () => {
  for (let n = 1; n <= 60; n++) {
    const p = pile(n, 180);
    assert.equal(p.length, n);
    for (const w of p) assert.ok(Math.abs(w.x) + w.w / 2 <= 90.01);
  }
});

test('Every game world is readable, day and night', () => {
  for (const w of WORLDS) for (const [g, ink, card, cardInk, accent] of [w.day, w.night]) {
    assert.ok(contrast(g, ink) >= 5.5, `${w.slug} ink ${contrast(g, ink).toFixed(1)}`);
    assert.ok(contrast(card, cardInk) >= 4.5, `${w.slug} card ${contrast(card, cardInk).toFixed(1)}`);
    assert.ok(contrast(g, accent) >= 4.5, `${w.slug} accent ${contrast(g, accent).toFixed(1)}`);
  }
});
