import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePlan, parseReply, matchNotes } from '../worker/src/reply.js';
import { bestPassages, hasKeyword } from '../worker/src/passages.js';

const ids = ['time-management-basics', 'inflation-explained'];

test('plan: picks a real guide and up to two articles', () => {
  assert.deepEqual(parsePlan('GUIDE: time-management-basics\nWIKI: Procrastination; "Self-control"; Extra', ids),
    { guide: 'time-management-basics', titles: ['Procrastination', 'Self-control'] });
});
test('plan: ignores an invented guide, "none" and an empty reply', () => {
  assert.deepEqual(parsePlan('GUIDE: made-up-guide\nWIKI: none', ids), { guide: null, titles: [] });
  assert.deepEqual(parsePlan('', ids), { guide: null, titles: [] });
});
test('reply: splits every part', () => {
  const r = parseReply('ANSWER: Shrink the first step.\nMORE:\n1. Pick one task.\n2. Do two minutes.\nQUESTION: What do you shrink?\nREPLY: The first step.\nNOTES: 1, 3, 9', 3);
  assert.equal(r.short, 'Shrink the first step.');
  assert.equal(r.more, '1. Pick one task.\n2. Do two minutes.');
  assert.deepEqual(r.recall, { q: 'What do you shrink?', a: 'The first step.' });
  assert.deepEqual(r.used, [1, 3]);
});
test('reply: bold labels work, and "none" leaves a part out', () => {
  const r = parseReply('**ANSWER:** 206 bones.\n**MORE:** none\n**QUESTION:** none\n**REPLY:** none\n**NOTES:** none', 2);
  assert.deepEqual(r, { short: '206 bones.', more: '', recall: null, used: [] });
});
test('reply: text without labels is still shown', () => {
  assert.equal(parseReply('206 bones.', 2).short, '206 bones.');
});
test('reply: a yes or no check is dropped', () => {
  assert.equal(parseReply('ANSWER: Prices rise.\nQUESTION: Do prices rise?\nREPLY: Yes, they do.\nNOTES: none', 0).recall, null);
});
test('a forgotten source is found again, an unrelated note is not', () => {
  const said = 'Make a small loop, pass the working end through, wrap it behind the standing part, then tighten.';
  const knots = 'To tie it, make a small loop in the standing part. Pass the working end up through the loop, wrap behind and tighten.';
  assert.deepEqual(matchNotes(said, [knots, 'Bananas are yellow berries grown in tropical countries.']), [1]);
});
test('guide matching: "cats" is not "catch"', () => {
  assert.equal(hasKeyword('Bug zappers catch hardly any mosquitoes', 'Why do cats purr?'), false);
  assert.equal(hasKeyword('Beat procrastination', 'How do I stop procrastinating?'), true);
});
test('passages keep the whole opening section', () => {
  const intro = Array.from({ length: 6 }, (_, i) => `Opening sentence number ${i} about something general.`).join(' ');
  assert.match(bestPassages(`${intro}\n== Later ==\nCats purr in many places and at many times.`, 'Why do cats purr?', 2).join(' '), /number 5/);
});
