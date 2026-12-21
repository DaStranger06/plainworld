import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paymentFor, schedule, splitAt, spanText, money } from '../src/lib/models/loan-math.ts';

test('matches the guide: 200,000 over 25 years at 5%', () => {
  const m = paymentFor(200000, 5, 300);
  assert.ok(Math.abs(m - 1169.18) < 0.5, `payment ${m}`);
  const s = schedule(200000, 5, m);
  assert.equal(s.months, 300);
  const first = splitAt(s, 5, m, 1);
  assert.ok(Math.abs(first.interest - 833.33) < 0.5);
  assert.ok(Math.abs(first.principal - 335.85) < 1);
  const total = 200000 + s.totalInterest;
  assert.ok(total > 349000 && total < 352000, `total ${total}`);
});

test('a payment below the monthly interest never clears the debt', () => {
  const s = schedule(3000, 22, 50); // interest is 55 a month
  assert.equal(s.months, Infinity);
  assert.ok(s.owed.at(-1)! > 3000);
});

test('paying more finishes sooner and costs less', () => {
  const a = schedule(15000, 8, paymentFor(15000, 8, 60));
  const b = schedule(15000, 8, paymentFor(15000, 8, 60) + 100);
  assert.ok(b.months < a.months && b.totalInterest < a.totalInterest);
});

test('zero rate and text helpers', () => {
  assert.equal(paymentFor(1200, 0, 12), 100);
  assert.equal(schedule(1200, 0, 100).totalInterest, 0);
  assert.equal(spanText(50), '4 years 2 months');
  assert.equal(spanText(300), '25 years');
  assert.equal(spanText(Infinity), 'never');
  assert.equal(money(150834), '150,830');
  assert.equal(money(1169.18), '1,169');
});
