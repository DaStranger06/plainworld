// Light and dark: the two copies of the dark tokens stay equal, and text stays readable on every surface in both modes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sunAltitude, lightFor } from '../src/lib/sun.ts';
import { contrast } from '../src/data/games/worlds.ts';

const css = readFileSync('src/styles/global.css', 'utf8');
const block = (start: string) => { const i = css.indexOf(start); assert.ok(i >= 0, start); return css.slice(i + start.length, css.indexOf('}', i)); };
const read = (b: string) => Object.fromEntries([...b.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const light = read(block('\n:root {')), auto = read(block(":root:not([data-theme='light']) {\n")), picked = read(block("\n:root[data-theme='dark'] {"));

test('the dark tokens are the same by phone setting and by choice', () => { assert.ok(Object.keys(picked).length > 20); assert.deepEqual(auto, picked); });

const PAIRS: [string, string, number][] = [
  ...['--ink', '--ink-2', '--muted', '--accent', '--link', '--ok', '--live'].flatMap((t) => ['--paper', '--paper-2', '--card'].map((s) => [t, s, 4.5] as [string, string, number])),
  ['--on-accent', '--accent', 4.5], ['--on-accent', '--ok', 4.5], ['--verm-ink', '--verm', 4.5], ['--sun-ink', '--sun', 4.5], ['--ink', '--hl', 4.5], ['--ink', '--kraft', 4.5],
  ['--band-ink', '--band', 4.5], ['--band-muted', '--band', 4.5], ['--band-accent', '--band', 4.5], ['--slip-ink', '--slip-bg', 4.5], ['--slip-accent', '--slip-bg', 4.5],
  ['--night-ink', '--night', 4.5], ['--night-muted', '--night', 4.5], ['--focus', '--paper', 3], ['--warn', '--paper', 3],
];
for (const [mode, t] of [['light', light], ['dark', { ...light, ...picked }]] as const)
  test(`text is readable in ${mode} mode`, () => {
    const low = PAIRS.map(([a, b, min]) => [a, b, contrast(t[a], t[b]), min] as const).filter(([, , c, min]) => c < min).map(([a, b, c]) => `${a} on ${b}: ${c.toFixed(2)}`);
    assert.deepEqual(low, []);
  });

test('daylight rule: light in a London winter morning, dark in the evening, and it runs on its own in the page head', () => {
  const alone = new Function(`return ${sunAltitude.toString()}`)() as typeof sunAltitude;
  assert.equal(lightFor(alone(new Date('2026-12-22T10:47:00Z'), 51.5, 0)), 'day');
  assert.equal(lightFor(alone(new Date('2026-12-22T18:00:00Z'), 51.5, 0)), 'night');
  assert.equal(lightFor(alone(new Date('2026-12-22T06:00:00Z'), 23.8, 90.4)), 'day');
});
