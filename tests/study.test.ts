import test from 'node:test';
import assert from 'node:assert/strict';
import { BASKET, cradle, fly, pulled, ROWS, SHELF_X, shelve, still, toss, type Ball, type Book } from '../src/lib/study.ts';

test('as many balls swing out as were pulled, on one side at a time', () => {
  assert.deepEqual(cradle(-0.5, 2), [-0.5, -0.5, 0, 0, 0]);
  assert.deepEqual(cradle(0.5, 2), [0, 0, 0, 0.5, 0.5]);
  assert.equal(pulled(0, -1), 1); assert.equal(pulled(4, 1), 1); assert.equal(pulled(3, 1), 2);
});

const ball = (x: number, y: number): Ball => ({ x, y, vx: 0, vy: 0, r: 9, floor: 470, in: false });
const run = (b: Ball, dt = 8) => { let n = 0; while (!still(b) && n++ < 5000) fly(b, dt); return n; };

test('a worked-out toss lands in the basket from anywhere, at any frame rate', () => {
  for (const x of [120, 240, 480, 800]) for (const dt of [4, 8, 16]) {
    const b = ball(x, 461); Object.assign(b, toss(b, { x: (BASKET.left + BASKET.right) / 2, y: BASKET.top }, 760)); run(b, dt); assert.ok(b.in, `${x} ${dt}`);
  }
});

test('a dropped ball settles on the floor and a wild throw stays in the room', () => {
  const a = ball(600, 100); assert.ok(run(a) < 5000); assert.equal(a.y, 461);
  const w = ball(600, 300); w.vx = 3; w.vy = -3; assert.ok(run(w) < 5000); assert.ok(w.in || (w.x > 84 && w.x < 876));
});

test('books make room, never overlap, and refuse a shelf that is too low or full', () => {
  const books: Book[] = [0, 1, 2, 3].map((k) => ({ x: SHELF_X + k * 20, w: 18, h: 50, row: 1 })); books.push({ x: 700, w: 20, h: 90, row: 2 });
  assert.equal(shelve(books, 4, 0, 700), false); assert.equal(books[4].row, 2);
  assert.equal(shelve(books, 4, 1, 712), true);
  const row = books.filter((b) => b.row === 1).sort((a, b) => a.x - b.x); assert.equal(row.length, 5);
  row.forEach((b, i) => { assert.ok(b.x >= SHELF_X && b.x + b.w <= ROWS[1].end); if (i) assert.ok(b.x >= row[i - 1].x + row[i - 1].w); });
  const full: Book[] = Array.from({ length: 10 }, (_, k) => ({ x: SHELF_X + k * 21, w: 19, h: 50, row: 0 })); full.push({ x: 700, w: 18, h: 40, row: 1 });
  assert.equal(shelve(full, 10, 0, 760), false);
});
