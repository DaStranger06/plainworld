import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL, COLS, H, ROWS, STORIES, W, area, change, own, placeAt, reply } from '../src/lib/models/crowd.ts';

const size = (d: string) => [...d.matchAll(/M([\d.]+) [\d.]+H([\d.]+)/g)].reduce((t, [, a, b]) => t + (Number(b) - Number(a)) / W, 0);

test('each headline\'s percentage matches its two counts, allowing for whole people', () => {
  for (const s of STORIES) { const raw = s.before * (1 + s.pct / 100); assert.ok(Math.abs(raw - s.after) <= 3, `${s.headline}: ${raw} against ${s.after}`); }
  // The turbulence counts come from hours in a year.
  assert.equal(Math.round(17.7 / 8.766), 2); assert.equal(Math.round(27.4 / 8.766), 3); assert.equal(Math.round((27.4 / 17.7 - 1) * 100), 55);
  // The plain headline says the same two numbers.
  for (const s of STORIES) { assert.ok(s.plain.startsWith(`${s.after} `)); assert.ok(s.plain.endsWith(` ${s.before}`)); }
});
test('the coloured area always covers exactly the number of people it claims', () => {
  for (let n = 0; n <= ALL; n++) assert.equal(size(area(0, n)), n);
  for (const [a, b] of [[2, 3], [56, 66], [30, 900], [39, 41], [40, 80], [5, 5]]) assert.equal(size(area(a, b)), b - a);
});
test('pressing a person picks that person, and the edges stay inside the crowd', () => {
  for (let n = 1; n <= ALL; n++) { const i = n - 1; assert.equal(placeAt((i % COLS + .5) * W, (Math.floor(i / COLS) + .5) * H), n); }
  assert.equal(placeAt(-50, -50), 1); assert.equal(placeAt(9999, 9999), ALL); assert.equal(ROWS * COLS, 1000);
});
test('replies and the visitor\'s own headline', () => {
  assert.match(reply(STORIES[0], 3), /^Yes, 3\./); assert.match(reply(STORIES[0], 300), /^You said 300\. It is 3\./); assert.match(reply(STORIES[1], 65), /^Very close/);
  assert.match(own(10, 100), /about 10 more/); assert.match(own(10, -50), /about 5 fewer/); assert.match(own(1, 50), /Less than one more/);
  assert.match(own(500, 200), /more than everyone/); assert.equal(change(500, 100).over, false); assert.equal(change(500, 100).n, 1000); assert.equal(change(40, -100).n, 0);
});
