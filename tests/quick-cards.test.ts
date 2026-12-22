// Quick read cards: every line on a card must make sense alone.
// The offside case is the bug Siam found on 22 Dec 2026: bullets kept only their bold words ("and").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { ideaCards, cardProblems, sentences } from '../src/lib/quick-cards.ts';

const cards = (html: string) => ideaCards(parseHTML(`<html><body><article class="prose">${html}</article></body></html>`).document.querySelector('.prose')!);

test('a bullet keeps its whole sentence, not just its bold words', () => {
  const [c] = cards('<h2>Offside</h2><p>A player is offside if:</p><ul><li>they are in the opponent’s half, <strong>and</strong></li><li>they are closer to the goal line than <strong>both the ball and the second-last defender</strong>.</li></ul>');
  assert.deepEqual(c.items.map((x) => x.text), ['they are in the opponent’s half, and', 'they are closer to the goal line than both the ball and the second-last defender.']);
  assert.deepEqual(c.items.map((x) => x.label), ['', '']);
});

test('a bold label always brings its meaning', () => {
  const [c] = cards('<h2>Cards</h2><ul><li><strong>Yellow card:</strong> a warning.</li><li><strong>Heat.</strong> Plants close their pores.</li></ul>');
  assert.deepEqual(c.items, [{ label: 'Yellow card:', text: 'Yellow card: a warning.' }, { label: 'Heat.', text: 'Heat. Plants close their pores.' }]);
});

test('numbered steps are never shortened or dropped', () => {
  const step = 'Stand to the side and slightly behind them. ' + 'Lean them forward and give up to 5 sharp back blows between the shoulder blades with the heel of your hand. '.repeat(2).trim();
  const [c] = cards(`<h2>Choking</h2><p>${'They cannot cough, speak or breathe and need help from you right now. '.repeat(2)}</p><ol>${`<li>${step}</li>`.repeat(9)}</ol>`);
  assert.equal(c.items.length, 9); assert.equal(c.more, 0);
  assert.ok(c.items.every((x) => x.text === step));
});

test('steps carry on after a code sample', () => {
  const [c] = cards('<h2>Make a file</h2><ol><li>Make a folder.</li><li>Paste this in:</li></ol><pre>code</pre><ol start="3"><li>Open the file.</li></ol>');
  assert.match(c.block, /code/); assert.deepEqual(c.rest.map((x) => x.text), ['Open the file.']); assert.equal(c.full, '');
});

test('a long bullet list says how many are left', () => {
  const [c] = cards(`<h2>Words</h2><ul>${'<li>One plain bullet here.</li>'.repeat(8)}</ul>`);
  assert.equal(c.items.length, 5); assert.equal(c.more, 3); assert.ok(c.full);
});

test('text that points at a table or code brings it along', () => {
  const [a, b] = cards('<h2>Ratios</h2><p>Good starting points:</p><table><tr><td>Basmati</td></tr></table><h2>Only a table</h2><table><tr><td>Reef knot</td></tr></table>');
  assert.match(a.block, /Basmati/); assert.match(b.block, /Reef knot/);
});

test('paragraphs are cut at the end of a sentence', () => {
  const long = 'The first sentence of this paragraph is long enough to stand on its own without any trouble at all. ';
  const [c] = cards(`<h2>Long</h2><p>${long.repeat(4)}</p>`);
  assert.ok(c.lead.endsWith('.') && !c.lead.includes('…') && c.lead.length < 200);
  assert.deepEqual(sentences('Dr. Khan met the U.S. President (a friend. Really). They spoke at 5 p.m. in Rome.').length, 2);
});

test('sub-headings never stand alone as bullets', () => {
  const [a, b] = cards('<h2>Tyres</h2><p>They matter most.</p><h3>Pressure</h3><p>Check it cold.</p><h3>Tread</h3><p>Look for wear.</p><h2>Oil</h2><p>It matters.</p><h3>One</h3><ol><li>Park.</li></ol><h3>Two</h3><p>Check it.</p>');
  assert.deepEqual(a.items.map((x) => x.text), ['Pressure: Check it cold.', 'Tread: Look for wear.']); assert.equal(b.items.length, 0);
});

test('details are offered only when there is more to read', () => {
  const [a, b] = cards('<h2>A</h2><p>Short and complete.</p><h2>B</h2><p>Short and complete.</p><h3>More</h3><p>Another paragraph.</p>');
  assert.equal(a.full, ''); assert.ok(b.full);
});

test('the build check catches fragments', () => {
  const base = { title: 't', lead: '', ordered: false, more: 0, rest: [], block: '', full: '' };
  assert.equal(cardProblems({ ...base, items: [{ label: 'Red:', text: 'Red:' }, { label: '', text: 'Fine.' }] }).length, 1);
  assert.equal(cardProblems({ ...base, lead: 'Paste this in:', items: [] }).length, 1);
  assert.equal(cardProblems({ ...base, lead: 'Fine.', items: [] }).length, 0);
});
