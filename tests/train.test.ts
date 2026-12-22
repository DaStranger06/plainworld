import test from 'node:test';
import assert from 'node:assert/strict';
import { braking, deal, FACES, FLOOR, LANDS, leverAt, PANE, resting, roll, start, STRETCH, throttleAt, TOP, travel, TUNNEL, type Ball, type Trip } from '../src/lib/train.ts';

test('a chosen stop is always reached, from any place, speed and frame rate', () => {
  for (const goal of [0, 1, 2, 3]) for (const lever of [0, 1, TOP]) for (const dt of [8, 16.7, 60]) {
    let t: Trip = { ...start(), rate: lever, goal }; let ms = 0; let top = t.at ?? Infinity;
    while (t.state !== 'here' && ms < 60000) { t = travel(t, dt, lever); ms += dt; if (t.state === 'coming') { assert.ok(t.at! <= top); top = t.at!; } }
    assert.equal(t.state, 'here', `${goal} ${lever} ${dt}`); assert.equal(t.land, goal); assert.equal(t.at, 0); assert.equal(t.rate, 0); assert.equal(t.goal, null);
  }
});
test('the place only changes while the tunnel covers the whole window', () => {
  for (const lever of [1, TOP]) { let t: Trip = { ...start(), rate: lever, goal: 2 }; for (let i = 0; i < 2000 && t.land === 0; i++) t = travel(t, 100, lever); assert.ok(t.tunnel!.x <= 0 && t.tunnel!.x + TUNNEL >= PANE); }
});
test('left running, the train finds new places by itself; standing, it stays put', () => {
  let t = start(); const seen = new Set<number>(); for (let i = 0; i < 20000; i++) { t = travel(t, 16, 1); seen.add(t.land); } assert.equal(seen.size, LANDS.length); assert.ok(STRETCH > 1000);
  let q = start(); for (let i = 0; i < 100; i++) q = travel(q, 16, 0); assert.equal(q.went, 0);
});
test('it waits at a station until the lever moves', () => {
  let t: Trip = { ...start(), at: 0, state: 'here' }; t = travel(t, 16, 0); assert.equal(t.state, 'here');
  for (let i = 0; i < 1200; i++) t = travel(t, 16, 1); assert.equal(t.state, 'free'); assert.equal(t.at, null); assert.ok(braking(1) > 0);
});
test('the lever and its reading agree, with a firm stop', () => { assert.equal(throttleAt(0.05), 0); for (const v of [0.4, 1, TOP]) assert.ok(Math.abs(throttleAt(leverAt(v)) - v) < 1e-9); });
test('the orange rolls back as the train pulls away, stays in the room, and settles', () => {
  let b: Ball = { x: 400, y: FLOOR, vx: 0, vy: 0, turn: 0 }; for (let i = 0; i < 60; i++) b = roll(b, 16, 0.25, 112, 750); assert.ok(b.x < 400);
  b = { ...b, y: 200, vx: 900, vy: -300 }; for (let i = 0; i < 1500; i++) { b = roll(b, 16, 0, 112, 750); assert.ok(b.x >= 112 && b.x <= 750 && b.y <= FLOOR); } assert.ok(resting(b));
});
test('a deal has two of every face', () => { const d = deal(); assert.equal(d.length, 12); FACES.forEach((_, i) => assert.equal(d.filter((c) => c === i).length, 2)); });
