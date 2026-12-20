// Siam's standing rules that can be checked in code. A rule written only in a prompt
// is easy to miss in a long session; a failing test is not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const home = readFileSync('src/pages/index.astro', 'utf8');
const markup = home.slice(home.indexOf('---', 3) + 3);
const sections = [...markup.matchAll(/<section class="([^"]+)"/g)].map((m) => m[1]);

test('home opens with the quote and the strange fact, not news', () => {
  assert.ok(sections.length > 0, 'no <section> found on the home page');
  assert.match(sections[0], /scene-hero/, `first section is "${sections[0]}"`);
  const hero = markup.slice(markup.indexOf('class="scene-hero"'), markup.indexOf('</section>'));
  assert.match(hero, /hero-quote/, 'the first section has no quote');
  assert.match(hero, /fact-card/, 'the first section has no strange fact');
});

test('news comes after the opening, never before it', () => {
  const pulse = sections.findIndex((s) => /\bpulse\b/.test(s));
  assert.ok(pulse > 0, 'the news section is missing or first');
});

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

test('no lantern motif in site code (dropped on 13 Dec; articles may still mention lanterns)', () => {
  const code = ['src/components', 'src/layouts', 'src/lib', 'src/pages', 'src/styles']
    .flatMap(files)
    .filter((p) => /\.(astro|ts|js|mjs|css|svg)$/.test(p));
  const hits = code.filter((p) => /lantern/i.test(readFileSync(p, 'utf8')));
  assert.deepEqual(hits, []);
});
