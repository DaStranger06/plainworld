import { test } from 'node:test';
import assert from 'node:assert/strict';
import { APERTURES, SHUTTERS, ISOS, stops, blurRadius, travel, met, well, balance, type Goal, type Light } from '../src/lib/models/camera.ts';

test('stops agree with the exposure value formula, log2(N squared / t)', () => {
  const ev = (a: number, t: number, i: number) => Math.log2(APERTURES[a] ** 2 * SHUTTERS[t]) - Math.log2(ISOS[i] / 100);
  const zero = ev(1, 5, 0);
  for (let a = 0; a < APERTURES.length; a++) for (let t = 0; t < SHUTTERS.length; t++) for (let i = 0; i < ISOS.length; i++)
    assert.ok(Math.abs(stops({ a, t, i }, 'day') - (zero - ev(a, t, i))) < 0.2, `${a} ${t} ${i}`);
});

test('a wide opening blurs the distance and a fast shutter freezes the ride', () => {
  assert.ok(blurRadius(6, 'far') > 6 && blurRadius(0, 'far') < 1.2);
  assert.ok(Math.abs(blurRadius(6, 'far') / blurRadius(2, 'far') - 4) < 0.01, 'f/2 blurs four times as much as f/8');
  assert.ok(travel(2) < 3.5 && travel(5) > 20);
});

test('fixing the brightness always works and never undoes a goal already met', () => {
  for (const light of ['day', 'dusk'] as Light[]) for (const g of ['freeze', 'soft', 'speed'] as Goal[]) for (let a = 0; a < 7; a++) for (let t = 0; t < 10; t++) for (let i = 0; i < 8; i++) {
    const d = { a, t, i }, n = balance(d, light, g);
    assert.ok(well(n, light), `${light} ${g} ${a} ${t} ${i} left at ${stops(n, light)}`);
    if (met(g, d)) assert.ok(met(g, n), `${light} ${g} ${a} ${t} ${i} lost the goal`);
  }
});

test('at dusk the soft background still works, with the rider sharp', () => {
  const n = balance({ a: 6, t: 3, i: 2 }, 'dusk', 'soft');
  assert.ok(well(n, 'dusk') && met('soft', n));
});
