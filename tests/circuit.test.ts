import test from 'node:test';
import assert from 'node:assert/strict';
import { burn, solve, wires, type Circuit } from '../src/lib/models/circuit.ts';
const make = (o: Partial<Circuit> = {}): Circuit => ({ cells: 2, on: true, layout: 'one', lamps: ['in', 'in'], ...o });
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('nothing flows through an open switch', () => { const r = solve(make({ on: false })); near(r.total, 0); near(r.watts, 0); });
test('one lamp follows volts = amps x ohms', () => { const r = solve(make()); near(r.push, 3); near(r.total, 0.2); near(r.watts, 0.6); });
test('two in a row share the push and halve the flow', () => { const r = solve(make({ layout: 'row' })); near(r.volts[0], 1.5); near(r.volts[1], 1.5); near(r.total, 0.1); });
test('two side by side each get the full push and double the flow', () => { const r = solve(make({ layout: 'side' })); near(r.volts[1], 3); near(r.total, 0.4); near(r.watts, 1.2); });
test('a missing lamp stops a row but not its neighbour side by side', () => {
  near(solve(make({ layout: 'row', lamps: ['out', 'in'] })).total, 0);
  const r = solve(make({ layout: 'side', lamps: ['out', 'in'] })); near(r.volts[0], 0); near(r.total, 0.2);
});
test('lamp power adds up to battery power', () => { for (const layout of ['one', 'row', 'side'] as const) { const r = solve(make({ layout, cells: 4 })); near(r.volts.reduce((t, v, i) => t + v * r.amps[i], 0), r.watts); } });
test('a lamp burns out above 6 V and not at 6 V', () => {
  assert.equal(burn(make({ cells: 4 })).lamps[0], 'in');
  assert.deepEqual(burn(make({ cells: 5 })).lamps, ['blown', 'in']);
  assert.deepEqual(burn(make({ cells: 6, layout: 'row' })).lamps, ['in', 'in']);
  assert.deepEqual(burn(make({ cells: 5, layout: 'side' })).lamps, ['blown', 'blown']);
  assert.deepEqual(burn(make({ cells: 6, on: false })).lamps, ['in', 'in']);
});
test('the wires meet the ends of the battery', () => { const w = wires('one', 4); assert.match(w.out, /^M444 405/); assert.match(w.back, /H196$/); });
