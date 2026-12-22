import { test } from 'node:test';
import assert from 'node:assert/strict';
import { around, BOARD, grooves, rest, RIM, settleAll, sing, STONES, turn, type Stone } from '../src/lib/peace.ts';

const legal = (s: Stone, all: Stone[]) => s.y === BOARD.y || all.some((o) => o !== s && Math.abs(o.y - o.h - s.y) < 0.01 && Math.abs(o.x - s.x) <= o.w * 0.7 + 0.01);

test('the stones start at rest', () => { for (const s of STONES) assert.ok(legal(s, STONES)); });

test('dropped anywhere, a stone ends on the board or squarely on another stone', () => {
  for (let k = 0; k < 4000; k++) {
    let all = STONES.map((s) => ({ ...s }));
    for (let n = 0; n < 6; n++) {
      const i = Math.floor(Math.random() * all.length); all = settleAll(all, i) as Stone[]; const s = { ...all[i], x: 640 + Math.random() * 280, y: 300 + Math.random() * 210 };
      const r = rest(s, all.filter((_, j) => j !== i)); all[i] = { ...s, x: r.x, y: r.y };
      for (const q of all) { assert.ok(q.x - q.w >= BOARD.left - 0.01 && q.x + q.w <= BOARD.right + 0.01); assert.ok(legal(q, all), JSON.stringify(all)); }
    }
  }
});

test('all five can be stacked', () => {
  const down: Stone[] = []; for (const s of STONES) { const r = rest({ ...s, x: 770, y: 380 }, down); assert.equal(r.rolled, false); down.push({ ...s, x: r.x, y: r.y }); }
  assert.equal(new Set(down.map((s) => s.y)).size, 5);
});

test('circling makes the bowl sing, stopping lets it fade', () => {
  let v = 0; for (let t = 0; t < 4000; t += 16) v = sing(v, 5, 16); assert.ok(v > 0.9); for (let t = 0; t < 12000; t += 16) v = sing(v, 0, 16); assert.ok(v < 0.01);
  assert.ok(Math.abs(turn(3, -3)) < 0.3); assert.equal(around({ x: RIM.x + RIM.rx, y: RIM.y }), 0);
});

test('the rake leaves five clean lines', () => { const g = grooves([{ x: 300, y: 320 }, { x: 320, y: 322 }, { x: 340, y: 330 }]); assert.equal(g.length, 5); assert.ok(g.every((d) => /^M[\d. L-]+$/.test(d))); });
