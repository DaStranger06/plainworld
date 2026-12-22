import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tax, mythTax, overall, rateOf, NOTES } from '../src/lib/models/tax.ts';

test('matches the worked example in the guide', () => {
  assert.equal(tax(50), 10000); assert.equal(overall(50), 0.2); assert.equal(rateOf(50), 0.4);
  assert.equal(tax(10), 0); assert.equal(tax(40), 6000);
});
test('a pay rise always leaves you with more; under the myth it would not', () => {
  for (let n = 0; n < NOTES; n++) assert.ok(1000 * (n + 1) - tax(n + 1) > 1000 * n - tax(n));
  assert.equal(41000 - tax(41) - (40000 - tax(40)), 600);
  assert.equal((40000 - mythTax(40)) - (41000 - mythTax(41)), 7400);
});
