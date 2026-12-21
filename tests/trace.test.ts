import { test } from 'node:test';
import assert from 'node:assert/strict';
import { path, score, coverage, SHAPES } from '../src/lib/trace.ts';

test('A perfect trace scores zero distance and full coverage', () => {
  for (const s of SHAPES) {
    const g = path(s);
    assert.ok(score(g, g) < 0.01, s);
    assert.ok(coverage(g, g) > 0.99, s);
  }
});

test('A trace 10 units off scores about 10, and a short scribble covers little', () => {
  const g = path('line');
  const off = g.map(([x, y]) => [x, y + 10] as [number, number]);
  assert.ok(Math.abs(score(off, g) - 10) < 0.5);
  assert.ok(coverage(g.slice(0, 30), g) < 0.15);
});
