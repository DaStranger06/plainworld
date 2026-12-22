import test from 'node:test';
import assert from 'node:assert/strict';
import { sunDay, altAt, phaseName, daylightText, lightMix, clock } from '../src/lib/sun-day.ts';
import { lightFor } from '../src/lib/sun.ts';

const london = sunDay(new Date(Date.UTC(2026, 11, 22)), 51.5, -0.1);
const near = (a: number | null, b: number, by: number) => assert.ok(a !== null && Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`);

test('London, 22 December: published sunrise 08:04, sunset 15:54', () => { near(london.rise, 484, 4); near(london.set, 954, 4); near(london.daylight, 470, 6); });
test('Dhaka, 22 December: about 10 h 40 min of light', () => { near(sunDay(new Date(Date.UTC(2026, 11, 21, 18)), 23.8, 90.4).daylight, 641, 8); });
test('polar winter and summer have no sunrise', () => {
  const dark = sunDay(new Date(Date.UTC(2026, 11, 22)), 78, 15); assert.equal(dark.rise, null); assert.match(daylightText(dark), /stays down/);
  assert.match(daylightText(sunDay(new Date(Date.UTC(2026, 5, 21)), 78, 15)), /stays up/);
});
test('moments have the right names', () => {
  const name = (m: number) => phaseName(london, m, altAt(london, m, 51.5, -0.1));
  assert.equal(name(london.rise!), 'Sunrise'); assert.equal(name(london.set!), 'Sunset'); assert.equal(name(london.noon), 'The sun at its highest');
  assert.equal(name(465), 'Dawn'); assert.equal(name(975), 'Dusk'); assert.equal(name(20), 'Night'); assert.equal(name(1400), 'Night');
});
test('the lights always add up, and settle on the light the page itself uses', () => {
  for (let a = -90; a <= 90; a += 0.5) { const m = lightMix(a); assert.ok(Math.abs(m.night + m.golden + m.day - 1) < 1e-9); assert.ok(Math.min(m.night, m.day) === 0); }
  for (const a of [-30, -10, 0, 12, 40]) assert.equal(lightMix(a)[lightFor(a)], 1);
});
test('clock', () => { assert.equal(clock(954), '15:54'); assert.equal(clock(5), '00:05'); });
