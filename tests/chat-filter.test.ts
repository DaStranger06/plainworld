import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, MAX } from '../worker/src/filter.js';
const ok = (t: string, out = t) => assert.deepEqual(check(t), { text: out }, t);
const no = (t: unknown, why: string) => assert.equal((check(t) as any).why, why, String(t));

test('ordinary talk goes through, in any language', () => {
  for (const t of ['hello there', 'See you at 10.30', 'I am 23 and it is 2026', 'Scunthorpe raccoon class assassin cocktail', 'I had pasta.it was nice', 'আমি ভালো আছি', 'happy birthday 🎂👨‍👩‍👧', 'so scared of dying', 'I feel really low tonight', 'cooool', 'Meet me in the booth, ok?', 'net profit is up', 'e.g. this one', 'a b c d']) ok(t);
});
test('links and contact details are refused', () => {
  for (const t of ['visit example.com', 'https://a.b', 'www.foo.bar', 'me at gmail dot com']) no(t, 'link');
  for (const t of ['me@x.com', 'call 07700 900123', '+44 7700 900 123']) no(t, 'contact');
});
test('abuse is refused, also when disguised', () => {
  for (const t of ['kys', 'k y s', 'k.y.s', 'KYS!!', 'k​ys', 'I will kill you', 'you should die', 'kill your self', 'go kill yourself']) no(t, 'word');
});
test('swearing is starred, long and empty messages are handled', () => {
  assert.match((check('that was shit') as any).text, /^that was s\*+$/);
  assert.equal((check('a'.repeat(500)) as any).text.length, MAX);
  no('   ', 'empty'); no(42, 'empty'); no('\u202e\u200b', 'empty');
});
