// A question you have answered must not come back by itself (Siam, 22 Dec 2026).
import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
const { deal, saw, unplayed, startOver, seenIn } = await import('../src/lib/games/common.ts');
const { freshPuzzle } = await import('../src/lib/games/quartets.ts');
const { GROUPS, CLASH } = await import('../src/data/games/quartets.ts');
const { CARDS } = await import('../src/data/games/myths.ts');
const { BALLPARK } = await import('../src/data/games/ballpark.ts');
const { EVENTS } = await import('../src/data/games/events.ts');
const { row } = await import('../src/lib/games/split.ts');
const { asGuess } = await import('../src/lib/guess.ts');

const same = <T,>(list: T[], id: (t: T) => string) => assert.equal(new Set(list.map(id)).size, list.length);
test('no pool holds the same question twice', () => { same(CARDS, (c) => c.s); same(BALLPARK, (b) => b.q); same(EVENTS, (e) => e.e); same(GROUPS, (g) => g.name); });

test('rounds never repeat a question, then the box is empty until you ask to go round again', () => {
  const id = (c: { s: string }) => c.s, met = new Set<string>();
  for (;;) {
    const round = deal('t', CARDS, 10, id); if (!round.length) break;
    for (const c of round) { assert.ok(!met.has(c.s)); met.add(c.s); saw('t', c.s); }
  }
  assert.equal(met.size, CARDS.length); assert.equal(unplayed('t', CARDS, id).length, 0);
  startOver('t'); assert.equal(seenIn('t').length, 0); assert.ok(deal('t', CARDS, 10, id).length > 0);
});

test('leaving half way keeps what you answered and only that', () => {
  const round = deal('h', BALLPARK, 5, (b) => b.q); saw('h', round[0].q); saw('h', round[1].q);
  const left = unplayed('h', BALLPARK, (b) => b.q).map((b) => b.q);
  assert.ok(!left.includes(round[0].q) && !left.includes(round[1].q) && left.includes(round[2].q));
});

test('Quartets: twenty boards in a row share no group with the board before', () => {
  const seen: string[] = []; let before: string[] = [];
  for (let i = 0; i < 20; i++) { const names = freshPuzzle(GROUPS, CLASH, Math.random, seen).groups.map((g) => g.name); assert.ok(!names.some((n) => before.includes(n))); seen.push(...names); before = names; }
});

test('an Even split row has one answer', () => {
  for (let i = 0; i < 50; i++) {
    const r = row(Math.random), gaps = r.flatMap((c, k) => (c == null ? [k] : [])); let ok = 0;
    for (let m = 0; m < 1 << gaps.length; m++) { const v = [...r]; gaps.forEach((g, k) => (v[g] = ((m >> k) & 1) as 0 | 1)); if (v.filter((x) => x === 0).length === 3 && !v.some((x, k) => k > 1 && x === v[k - 1] && x === v[k - 2])) ok++; }
    assert.equal(ok, 1); assert.ok(gaps.length >= 3);
  }
});

test('Ballpark numbers fit the ruler on the front page', () => {
  for (const b of BALLPARK.filter((x) => x.a >= 10 && x.a <= 1e13)) { const g = asGuess(b); assert.ok(g.min >= 1 && g.min < g.a && g.max > g.a, b.q); }
});
