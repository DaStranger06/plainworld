// Quick read cards: one per h2 section of a guide or story, short enough to skim and complete
// enough to make sense alone. Every line is a whole sentence from the article, never a fragment.
// Runs in the browser (QuickCards.astro), in the tests and in check:site, which audits every page.
export interface Item { label: string; text: string }
export interface IdeaCard {
  title: string;
  lead: string;          // opening sentences
  items: Item[];         // list items; `label` is the bold start of `text`, if it has one
  ordered: boolean;
  more: number;          // list items left for "Show the details"
  rest: Item[];          // steps that carry on after that table or code ("4. Double-click the file")
  block: string;         // a table or code sample the text points at
  full: string;          // the whole section, or '' when the card already shows all of it
}

const LEAD = 190;        // a paragraph is trimmed to whole sentences within this
const THIN = 90;         // a lead shorter than this also takes what comes next
const BULLET = 150;      // a bullet is trimmed to whole sentences within this
const MAX_ITEMS = 6;     // longer bullet lists show five and say how many are left; numbered steps are never cut,
                         // because a missing step (first aid, a car jack) can mislead or hurt someone
const squash = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const isList = (e?: Element | null) => !!e && /^(UL|OL)$/.test(e.tagName);
const isBlock = (e?: Element | null) => !!e && /^(TABLE|PRE)$/.test(e.tagName);

const ABBR = /(?:^|[\s("“‘])(?:Mr|Mrs|Ms|Dr|Prof|St|Sen|Rep|Gov|Gen|Jr|Sr|vs|v|No|approx|e\.g|i\.e|etc|\p{Lu}|(?:\p{Lu}\.)+\p{Lu})\.$/u;
const balanced = (s: string) => (s.match(/\(/g)?.length ?? 0) <= (s.match(/\)/g)?.length ?? 0) && (s.match(/“/g)?.length ?? 0) <= (s.match(/”/g)?.length ?? 0);

/** Split into sentences without breaking on abbreviations, inside brackets or inside quotes. */
export function sentences(text: string): string[] {
  const t = squash(text), out: string[] = []; let from = 0;
  for (const m of t.matchAll(/[.!?]["”’)]*\s+(?=["“‘(]?[\p{Lu}\p{N}£$€])/gu)) {
    const s = t.slice(from, m.index + m[0].trimEnd().length);
    if (ABBR.test(s) || !balanced(s)) continue;
    out.push(s); from = m.index + m[0].length;
  }
  if (from < t.length) out.push(t.slice(from));
  return out;
}

/** As many whole sentences as fit in `max`, but never less than `min` characters if there is more. */
export function trim(text: string, max = LEAD, min = THIN): string {
  let out = '';
  for (const s of sentences(text)) { if (out.length >= min && out.length + 1 + s.length > max) break; out += (out ? ' ' : '') + s; }
  return out;
}

/** A bullet in a sentence or two, always more than its bold label ("Heat."). */
export const itemText = (text: string, label = '') => trim(text, BULLET, Math.max(label.length + 1, 25));

function item(li: Element, whole: boolean): Item {
  // The item's own words, without any list, table or code nested inside it.
  const own = li.cloneNode(true) as Element;
  own.querySelectorAll('ul, ol, table, pre').forEach((e) => e.remove());
  const text = squash(own.textContent), bold = squash(own.querySelector('strong, .kw')?.textContent);
  const label = bold && text.startsWith(bold) ? bold : '';
  return { label, text: whole ? text : itemText(text, label) };
}

// Section HTML for the card: no repeated ids, and key-word buttons back to plain bold words.
function html(e: Element): string {
  const c = e.cloneNode(true) as Element; c.removeAttribute('id');
  c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
  c.querySelectorAll('button').forEach((b) => { const s = b.ownerDocument.createElement('strong'); s.textContent = b.textContent; b.replaceWith(s); });
  return c.outerHTML;
}

function card(title: string, parts: Element[]): IdeaCard {
  const c: IdeaCard = { title, lead: '', items: [], ordered: false, more: 0, rest: [], block: '', full: '' };
  let i = parts.findIndex((p) => p.tagName === 'P' ? !!squash(p.textContent) : isList(p) || isBlock(p));
  if (i >= 0) {
    if (parts[i].tagName === 'P') {
      let j = i; while (parts[j]?.tagName === 'P') j++;      // j: what follows the opening paragraphs
      const say = (k: number) => { const t = squash(parts[k].textContent); return t.endsWith(':') && k === j - 1 && (isList(parts[j]) || isBlock(parts[j])) ? t : trim(t); };
      c.lead = say(i);
      const introduces = (k: number) => squash(parts[k].textContent).endsWith(':');
      if (parts[j]?.tagName === 'OL') { if (j - 1 > i) c.lead += '\n' + say(j - 1); i = j; }  // steps always make the card
      else if (introduces(i) && i === j - 1) i = j;
      else if (c.lead.length < THIN) {
        // A thin opening line is not worth a card: add the next paragraph, or what it introduces.
        if (i < j - 1) { c.lead += '\n' + say(i + 1); i = introduces(i + 1) && i + 1 === j - 1 ? j : parts.length; } else i = j;
      } else i = parts.length;
    }
    if (isList(parts[i])) {
      const all = [...parts[i].children].filter((e) => e.tagName === 'LI');
      const show = parts[i].tagName === 'UL' && all.length > MAX_ITEMS ? all.slice(0, MAX_ITEMS - 1) : all;
      c.items = show.map((li) => item(li, parts[i].tagName === 'OL')); c.ordered = parts[i].tagName === 'OL'; c.more = all.length - show.length;
      // A numbered list split by a table or code sample is still one set of steps.
      const on = parts.findIndex((p, k) => k > i && p.tagName === 'OL' && Number(p.getAttribute('start')) === all.length + 1);
      if (c.ordered && on > 0 && parts.slice(i + 1, on).every(isBlock)) c.rest = [...parts[on].children].filter((e) => e.tagName === 'LI').map((li) => item(li, true));
      if (c.rest.length || (!c.more && c.items.at(-1)?.text.endsWith(':'))) i++;
    } else if (/^H[3-6]$/.test(parts[i]?.tagName ?? '')) {
      const heads = parts.filter((p) => p.tagName === parts[i].tagName);
      // Sub-headings become bullets only when each can bring its opening sentence with it.
      if (heads.length > 1 && heads.every((h) => h.nextElementSibling?.tagName === 'P' && !squash(h.nextElementSibling.textContent).endsWith(':'))) {
        c.items = heads.map((h) => { const label = squash(h.textContent).replace(/[.:]$/, '') + ':'; return { label, text: `${label} ${itemText(squash(h.nextElementSibling!.textContent))}` }; });
      }
    }
    if (isBlock(parts[i])) c.block = html(parts[i]);
  }
  const words = (s: string) => s.replace(/\s+/g, '');
  const shown = words(c.lead + [...c.items, ...c.rest].map((x) => x.text).join('')) + (c.block ? words(parts.find(isBlock)?.textContent ?? '') : '');
  if (words(parts.map((p) => p.textContent).join('')).length !== shown.length || parts.some((p) => p.querySelector('img, svg') || /^(IMG|FIGURE)$/.test(p.tagName))) c.full = parts.map(html).join('');
  return c;
}

/** Every idea card for an article: the opening, then one per h2. */
export function ideaCards(prose: Element): IdeaCard[] {
  const sections: { title: string; parts: Element[] }[] = [{ title: 'The point', parts: [] }];
  for (const e of prose.children) {
    if (/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName) || e.classList.contains('kw-pop')) continue;
    if (e.tagName === 'H2') sections.push({ title: squash(e.textContent), parts: [] });
    else sections.at(-1)!.parts.push(e);
  }
  return sections.filter((s) => s.parts.length).map((s) => card(s.title, s.parts));
}

/** What is wrong with a card, in words. Used by check:site so a broken card cannot go live. */
export function cardProblems(c: IdeaCard): string[] {
  const out: string[] = [];
  if (!c.lead && !c.items.length && !c.block) out.push('card is empty');
  const last = c.items.length ? c.items.at(-1)!.text : c.lead;
  if (last.endsWith(':') && !c.block && !c.more) out.push(`card stops at a colon: "${last.slice(-50)}"`);
  c.items.forEach((x, i) => {
    if (!x.text) out.push('card has an empty list item');
    else if (x.text.endsWith(':') && i < c.items.length - 1) out.push(`list item is only a label: "${x.text}"`);
  });
  return out;
}
