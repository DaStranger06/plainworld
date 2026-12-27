// The Arcade page's ten small games. Each asks one question, answered on the spot, then offers another or the full game.
// It shares its memory with the full games (saw/unplayed in common.ts), so an answered question never comes back.
import { AGAIN, allPlayed, saw, seenIn, startOver, unplayed, reduced, sfx, tone, hold, buzz } from './common';
import { judge, pairs, tilt, MAX, type Pair } from './balance';
import { freshPuzzle } from './quartets';
import { mountScale, pourButton } from './scale';
import { fit } from './sky';
import { SLUG as ATLAS, mountAtlas, dealMap, missText, about, type AtlasMap, type Piece } from './atlas';
import { decode, pretty, DASH, GAP, MORSE, WORDS } from './morse';
import { row as makeRow } from './split';
import { words, val } from './words';
import { WORLDS } from '../../data/games/worlds';

// A few questions per game are in the page, so it is ready at once. The whole box is fetched after the first answer,
// or straight away when this visitor has answered everything in the page.
const D = (window as any).__arc;
let box: Promise<any> | null = null, full: any = null;
const fetchBox = () => (box ??= fetch(document.querySelector<HTMLAnchorElement>('[data-pools]')!.href).then((r) => r.json()).then((p) => {
  p.balance = pairs(p.masses).filter((x) => x.n >= 4 && x.n <= 24); return (full = p);
}).catch(() => (box = null)));
/** `n` random questions this browser has not answered, or none if it has done them all. */
async function pick<T>(slug: string, kind: string, id: (t: T) => string, n = 1): Promise<T[]> {
  let left = unplayed<T>(slug, (full ?? D)[kind], id);
  if (left.length < n && !full) { await fetchBox(); if (full) left = unplayed<T>(slug, full[kind], id); }
  const out: T[] = [];
  while (out.length < n && left.length) out.push(left.splice(Math.floor(Math.random() * left.length), 1)[0]);
  return out.length < n ? [] : out;
}
const root = (slug: string) => document.querySelector<HTMLElement>(`.toy[data-slug="${slug}"]`)!;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const NS = 'http://www.w3.org/2000/svg';
const make = (tag: string, a: Record<string, string | number>, to: Element) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, String(a[k])); to.appendChild(e); return e; };

const link = (t: HTMLElement) => { const a = document.createElement('a'); a.href = t.querySelector<HTMLAnchorElement>('h2 a')!.href; a.textContent = `Play ${WORLDS.find((w) => w.slug === t.dataset.slug)!.name}`; return a; };
const push = (text: string, act: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', act); return b; };
/** Say what happened, then offer another question or the full game. */
function said(t: HTMLElement, text: string, ask?: () => unknown) {
  const p = t.querySelector<HTMLElement>('[data-said]')!;
  if (!ask) return p.replaceChildren(text + ' ', link(t));
  fetchBox();
  p.replaceChildren(text + ' ', push('Another one', async () => { await ask(); t.querySelector<HTMLElement>('.toy-body button:not(:disabled), .toy-body input, .toy-body [tabindex]')?.focus({ preventScroll: true }); }), ' ', link(t));
}
const hush = (t: HTMLElement) => t.querySelector('[data-said]')!.replaceChildren();
/** Nothing left to ask: say so, and go round again only if the player wants to. */
function empty(t: HTMLElement, slug: string, n: number, things: string, ask: () => unknown) {
  t.querySelector<HTMLElement>('.toy-body')!.inert = true;
  t.querySelector('[data-said]')!.replaceChildren(allPlayed(n, things, ['myth-or-fact', 'ballpark', 'sooner'].includes(slug)) + ' ', push(AGAIN, () => { startOver(slug); t.querySelector<HTMLElement>('.toy-body')!.inert = false; ask(); }));
}

// ---------- Balance ----------
{
  const t = root('balance'), id = (x: Pair) => x.id, scale = mountScale(t.querySelector('[data-scale]')!);
  const out = t.querySelector('[data-count]')!, go = t.querySelector<HTMLButtonElement>('[data-go]')!;
  const less = t.querySelector<HTMLButtonElement>('[data-less]')!, more = t.querySelector<HTMLButtonElement>('[data-one]')!;
  let n = 0, p: Pair, done = false;
  const set = (k: number) => { n = Math.max(0, Math.min(MAX, k)); out.textContent = String(n); scale.load(n); go.disabled = !n; };
  const add = (k: number) => { if (!p || done || n + k < 0 || n + k > MAX) return; set(n + k); scale.tip(0); tone(210 + n * 7, 70, 'triangle', 0.06); buzz(5); };
  pourButton(more, () => add(1)); less.addEventListener('click', () => add(-1));
  t.querySelector('[data-scale]')!.addEventListener('click', () => add(1));
  go.addEventListener('click', () => {
    const how = judge(p, n); scale.tip(tilt(p, n));
    if (how === 'level') sfx.good(); else tone(150, 260, 'sine', 0.08);
    if (how !== 'level') return said(t, `${n < p.n ? 'Too light. Add some' : 'Too heavy. Take some off'} and try again.`);
    done = true; [go, less, more].forEach((b) => (b.disabled = true)); saw('balance', id(p));
    said(t, `Level. ${cap(p.big.one)}: ${p.big.say}.`, ask);
  });
  async function ask() {
    const [q] = await pick<Pair>('balance', 'balance', id); if (!q) return empty(t, 'balance', full.balance.length, 'pairs', ask);
    p = q; done = false; less.disabled = more.disabled = false; hush(t);
    t.querySelector('[data-line]')!.textContent = `How many ${p.small.many} weigh the same as ${p.big.one}?`;
    scale.name(p.big.one.replace(/^(an?|the) /, '')); scale.tip(0); set(3);
  }
  ask();
}

// ---------- Night sky ----------
{
  type Sky = { name: string; id: string; meaning: string; lines: [number, number][]; pts: { x: number; y: number }[]; mag: number[] };
  const t = root('night-sky'), svg = t.querySelector<SVGSVGElement>('[data-sky]')!;
  let c: Sky, pts: { x: number; y: number }[] = [], lit = new Set<number>(), lines: Element[] = [], stars: Element[] = [];
  const light = (i: number) => {
    if (lit.has(i)) return;
    lit.add(i); stars[i].classList.add('lit'); tone(440 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][lit.size - 1] / 12), 420, 'sine', 0.05); buzz(6);
    c.lines.forEach(([a, b], k) => { if (lit.has(a) && lit.has(b)) lines[k].classList.add('on'); });
    if (lit.size === pts.length) { saw('night-sky', c.id); said(t, `${c.name}: ${c.meaning[0].toLowerCase() + c.meaning.slice(1)}.`, ask); }
  };
  async function ask() {
    const [q] = await pick<Sky>('night-sky', 'sky', (x) => x.id); if (!q) return empty(t, 'night-sky', full.sky.length, 'of these figures', ask);
    c = q; pts = fit(c.pts, 600, 400, 70, 60); lit = new Set(); svg.textContent = ''; hush(t);
    lines = c.lines.map(([a, b]) => make('line', { x1: pts[a].x, y1: pts[a].y, x2: pts[b].x, y2: pts[b].y, pathLength: 1 }, svg));
    stars = pts.map((s, i) => {
      const g = make('g', { class: 'st', tabindex: 0, role: 'button', 'aria-label': `Star ${i + 1}` }, svg);
      make('circle', { cx: s.x, cy: s.y, r: 34, class: 'hit' }, g); make('circle', { cx: s.x, cy: s.y, r: Math.max(5, 12 - c.mag[i] * 1.8), class: 'core' }, g);
      g.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'Enter' || k === ' ') { e.preventDefault(); light(i); } });
      return g;
    });
  }
  const at = (e: PointerEvent) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse()); pts.forEach((s, i) => { if (Math.hypot(s.x - q.x, s.y - q.y) < 34) light(i); }); };
  svg.addEventListener('pointerdown', at); svg.addEventListener('pointermove', at);
  ask();
}

// ---------- Atlas ----------
{
  const t = root('atlas'), files = [...document.querySelectorAll<HTMLAnchorElement>('[data-file]')], got: Record<string, AtlasMap> = { [D.atlas.id]: D.atlas };
  const say = (s: string) => { t.querySelector('[data-said]')!.textContent = s; }, line = t.querySelector('[data-line]')!;
  let map: AtlasMap, misses = 0;
  const board = mountAtlas(t.querySelector('[data-map]')!, {
    lift: () => sfx.tick(),
    drop(p, dx, dy) { sfx.bad(); if (++misses > 1) board.outline(); say(missText(map, p, dx, dy) + (misses === 2 ? ' Here is its outline.' : '')); },
    fit(p: Piece) { sfx.good(); buzz([8, 30, 8]); saw(ATLAS, p.id); line.textContent = map.name; said(t, about(p), ask); },
    ask: (p) => { if (!t.querySelector('[data-said] button')) say(about(p)); },
  });
  async function ask() {
    const seen = new Set(seenIn(ATLAS)), f = files.find((x) => x.dataset.ids!.split(' ').some((k) => !seen.has(k)));
    if (!f) { board.show(D.atlas, seen); line.textContent = 'Every map is whole.'; return said(t, ''); }
    const id = f.dataset.file!;
    try { map = got[id] ??= await fetch(f.href).then((r) => { if (!r.ok) throw 0; return r.json(); }); } catch { return said(t, 'The next map did not load.', ask); }
    const [p] = dealMap(map, 1); misses = 0; hush(t); board.show(map, seen); board.hold(p); line.textContent = `Drag ${p.name} to its place, or tap the spot.`;
  }
  ask();
}

// ---------- Myth or fact ----------
{
  const t = root('myth-or-fact'), card = t.querySelector<HTMLElement>('[data-card]')!;
  const row = t.querySelector<HTMLElement>('.toy-row')!, text = card.querySelector('p')!;
  type Card = { s: string; fact: boolean; why: string };
  let c: Card, x0 = 0, y0 = 0, dx = 0, drag = false, over = true;
  async function ask() {
    const [q] = await pick<Card>('myth-or-fact', 'myth', (x) => x.s); if (!q) return empty(t, 'myth-or-fact', full.myth.length, 'of these cards', ask);
    c = q; over = false; row.hidden = false; card.classList.remove('done'); card.style.transform = ''; text.textContent = c.s; hush(t);
  }
  const say = (fact: boolean) => {
    if (over) return; over = true; saw('myth-or-fact', c.s); row.hidden = true; card.classList.add('done');
    const ok = fact === c.fact; if (ok) sfx.good(); else sfx.bad();
    const show = () => { text.textContent = c.why; card.style.transform = ''; said(t, `${ok ? 'Yes' : 'Not quite'}, it is a ${c.fact ? 'fact' : 'myth'}.`, ask); };
    if (reduced()) return show();
    const side = fact ? 1 : -1;
    card.animate([{ transform: card.style.transform || 'none' }, { transform: `translateX(${side * 120}%) rotate(${side * 16}deg)`, opacity: 0 }], { duration: 260, easing: 'ease-in' }).onfinish = () => { show(); card.animate([{ transform: 'translateY(24px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.75,.25,1)' }); };
  };
  row.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-say]'); if (b) say(b.dataset.say === 'fact'); });
  card.addEventListener('pointerdown', (e) => { if (over) return; drag = true; x0 = e.clientX; y0 = e.clientY; dx = 0; card.setPointerCapture(e.pointerId); });
  card.addEventListener('pointermove', (e) => { if (!drag) return; dx = e.clientX - x0; card.style.transform = `translate(${dx}px, ${(e.clientY - y0) * 0.2}px) rotate(${dx * 0.05}deg)`; });
  const drop = () => { if (!drag) return; drag = false; if (Math.abs(dx) > 80) say(dx > 0); else { card.style.transition = 'transform 260ms'; card.style.transform = ''; setTimeout(() => (card.style.transition = ''), 260); } };
  card.addEventListener('pointerup', drop); card.addEventListener('pointercancel', () => { dx = 0; drop(); });
  ask();
}

// ---------- Ballpark ----------
{
  const t = root('ballpark'), r = t.querySelector<HTMLInputElement>('[data-range]')!;
  const num = t.querySelector('[data-num]')!, go = t.querySelector<HTMLButtonElement>('[data-go]')!;
  type Q = { q: string; a: number; unit: string };
  let g: Q, hi = 6, tick = 0;
  const v = () => val((+r.value / 1000) * hi);
  const paint = () => { num.textContent = words(v()); r.setAttribute('aria-valuetext', `${words(v())} ${g.unit}`); const k = Math.floor(+r.value / 20); if (k !== tick) { tick = k; } };
  r.addEventListener('input', () => { const was = tick; paint(); if (tick !== was) { sfx.tick(); buzz(3); } });
  go.addEventListener('click', () => {
    saw('ballpark', g.q);
    const you = v(), x = Math.max(you / g.a, g.a / you), from = +r.value, to = (Math.log10(g.a) / hi) * 1000, t0 = performance.now();
    go.hidden = true; r.disabled = true; if (x < 2) sfx.good(); else sfx.bad();
    said(t, `${x <= 1.1 ? 'Spot on' : x < 2 ? 'Close' : you > g.a ? 'Smaller than that' : 'Bigger than that'}. It is ${words(g.a)} ${g.unit}.`, ask);
    const mine = g, glide = (n: number) => { if (g !== mine) return; const k = reduced() ? 1 : Math.min(1, (n - t0) / 900), p = from + (to - from) * (1 - (1 - k) ** 3); r.value = String(p); num.textContent = k < 1 ? words(v()) : words(g.a); if (k < 1) requestAnimationFrame(glide); };
    requestAnimationFrame(glide);
  });
  async function ask() {
    const [q] = await pick<Q>('ballpark', 'ballpark', (x) => x.q); if (!q) return empty(t, 'ballpark', full.ballpark.length, 'of these numbers', ask);
    g = q; hi = Math.min(10, Math.ceil(Math.log10(g.a)) + 2); t.querySelector('[data-q]')!.textContent = g.q;
    go.hidden = false; r.disabled = false; r.value = '180'; hush(t); paint();
  }
  ask();
}

// ---------- Quartets: the odd one out ----------
{
  type Odd = { name: string; odd: string; other: string; tiles: string[] };
  const t = root('quartets'), box = t.querySelector('[data-tiles]')!, KEY = 'quartets-odd';
  async function ask() {
    let [p] = full ? [] : await pick<Odd>(KEY, 'odd', (x) => x.name);
    if (!p) { // the box is here: make one from groups not used yet
      const f = full ?? await fetchBox(); if (!f) return;
      const [a, b] = freshPuzzle(f.groups, f.clash, Math.random, seenIn(KEY)).groups;
      p = { name: a.name, odd: b.words[0], other: b.name, tiles: [...a.words.slice(0, 3)] }; p.tiles.splice(Math.floor(Math.random() * 4), 0, p.odd);
    }
    hush(t);
    box.replaceChildren(...p.tiles.map((w) => push(w, () => {
      saw(KEY, p.name);
      box.querySelectorAll('button').forEach((x) => { x.disabled = true; x.classList.toggle('odd', x.textContent === p.odd); });
      if (w === p.odd) sfx.good(); else sfx.bad();
      said(t, `${w === p.odd ? 'Yes' : 'Not quite'}. The three are “${p.name}”. ${p.odd} belongs with “${p.other}”.`, ask);
    })));
  }
  ask();
}

// ---------- Even split: one row ----------
{
  const t = root('even-split'), box = t.querySelector('[data-cells]')!, KEY = 'split-row';
  function ask() {
    let row = makeRow(Math.random); const seen = new Set(seenIn(KEY)), key = (r: typeof row) => r.map((v) => v ?? '_').join('');
    for (let k = 0; k < 200 && seen.has(key(row)); k++) row = makeRow(Math.random);
    const id = key(row); hush(t);
    const cells = row.map((v, i) => { const b = push('', () => { if (b.classList.contains('fixed')) return; row[i] = row[i] === 0 ? 1 : 0; sfx.tick(); buzz(5); paint(); check(); }); if (v != null) b.classList.add('fixed'); return b; });
    box.replaceChildren(...cells);
    const paint = () => cells.forEach((b, i) => { b.dataset.v = row[i] == null ? '' : String(row[i]); b.setAttribute('aria-label', `Tile ${i + 1}: ${row[i] == null ? 'empty' : row[i] ? 'black' : 'red'}${b.classList.contains('fixed') ? ', fixed' : ''}`); });
    function check() {
      if (row.includes(null) || row.filter((v) => v === 0).length !== 3 || row.some((v, i) => i > 1 && v === row[i - 1] && v === row[i - 2])) return;
      cells.forEach((b, i) => { b.classList.add('fixed'); if (!reduced()) b.animate([{ transform: 'none' }, { transform: 'translateY(-14px)' }, { transform: 'none' }], { duration: 420, delay: i * 60, easing: 'ease-out' }); });
      saw(KEY, id); sfx.good(); said(t, 'That row works.', ask);
    }
    paint();
  }
  ask();
}

// ---------- Sooner ----------
{
  type Ev = { e: string; y: number };
  const t = root('sooner'), box = t.querySelector('[data-pair]')!, yr = (y: number) => (y < 0 ? `${-y} BC` : String(y));
  async function ask() {
    let pair: Ev[] = [];
    for (let k = 0; k < 30; k++) { pair = await pick<Ev>('sooner', 'sooner', (x) => x.e, 2); if (!pair.length || Math.abs(pair[0].y - pair[1].y) > 20) break; }
    if (!pair.length) return empty(t, 'sooner', full.sooner.length, 'of these events', ask);
    const first = Math.min(pair[0].y, pair[1].y); hush(t);
    const bs = pair.map((e, i) => push(e.e, () => {
      const ok = pair[i].y === first; if (ok) sfx.good(); else sfx.bad();
      pair.forEach((x) => saw('sooner', x.e));
      const gap = Math.abs(pair[0].y - pair[1].y);
      // Swap places if need be, sliding, so the older one ends on top.
      const tops = bs.map((x) => x.getBoundingClientRect().top);
      bs.forEach((x, k) => { x.disabled = true; const y = document.createElement('b'); y.textContent = yr(pair[k].y); x.prepend(y); });
      if (pair[0].y !== first) box.prepend(bs[1]);
      if (!reduced()) bs.forEach((x, k) => x.animate([{ transform: `translateY(${tops[k] - x.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.75,.25,1)' }));
      said(t, `${ok ? 'Yes' : 'The other one'}, by ${gap.toLocaleString('en-GB')} ${gap === 1 ? 'year' : 'years'}.`, ask);
    }));
    box.replaceChildren(...bs);
  }
  ask();
}

// ---------- Lighthouse: hold the lamp ----------
{
  const t = root('lighthouse'), box = t.querySelector<HTMLElement>('.lh')!, key = t.querySelector<HTMLButtonElement>('[data-key]')!;
  const text = t.querySelector('[data-text]')!, code = t.querySelector('[data-code]')!;
  let want = '';
  const ask = () => {
    const left = unplayed('lighthouse-words', WORDS, (w) => w); if (!left.length) return empty(t, 'lighthouse-words', WORDS.length, 'words', ask);
    want = left[Math.floor(Math.random() * left.length)]; sym = word = ''; hush(t);
    text.textContent = want.split('').join(' '); code.textContent = want.split('').map((c) => pretty(MORSE[c])).join(' ');
  };
  let sym = '', word = '', at = 0, gap = 0, stop: () => void = () => {};
  const down = () => { if (at) return; clearTimeout(gap); at = performance.now(); box.classList.add('lit'); stop = hold(520); };
  const up = () => {
    if (!at) return; const ms = performance.now() - at; at = 0; box.classList.remove('lit'); stop();
    if (!word) text.textContent = '';
    sym += ms < DASH ? '.' : '-'; code.textContent = pretty(sym);
    gap = window.setTimeout(() => { word = (word + decode(sym)).slice(-8); sym = ''; text.textContent = word; if (word.endsWith(want)) { sfx.good(); saw('lighthouse-words', want); said(t, `${want}, sent.`, ask); } }, GAP);
  };
  ask();
  key.addEventListener('pointerdown', (e) => { key.setPointerCapture(e.pointerId); down(); }); key.addEventListener('pointerup', up); key.addEventListener('pointercancel', up);
  key.addEventListener('contextmenu', (e) => e.preventDefault()); key.addEventListener('blur', up);
  key.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) down(); } });
  key.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
}

// ---------- Flicker: what changed in the blink? ----------
{
  const t = root('flicker'), svg = t.querySelector<SVGSVGElement>('[data-city]')!, b = t.querySelector<HTMLButtonElement>('[data-blink]')!;
  const rects = [...svg.querySelectorAll<SVGRectElement>('rect')], size = (r: Element, k: number) => { r.setAttribute('height', String(k)); r.setAttribute('y', String(240 - k)); };
  let odd = 0, r = rects[0], h = 0, alt = 0, on = false, blinks = 0, over = false;
  // A new skyline and a new building every time.
  const ask = () => {
    const was = odd; while (odd === was) odd = Math.floor(Math.random() * rects.length);
    rects.forEach((x) => size(x, 80 + Math.floor(Math.random() * 12) * 10));
    r = rects[odd]; h = +r.getAttribute('height')!; alt = h > 130 ? h - 44 : h + 44; on = false; blinks = 0; over = false; b.hidden = false; hush(t);
  };
  ask();
  b.addEventListener('click', () => {
    if (b.disabled) return; b.disabled = true; svg.classList.add('shut'); blinks++;
    setTimeout(() => { on = !on; size(r, on ? alt : h); svg.classList.remove('shut'); b.disabled = false; }, 320);
    if (blinks === 1) rects.forEach((x, i) => { x.setAttribute('tabindex', '0'); x.setAttribute('role', 'button'); x.setAttribute('aria-label', `Building ${i + 1}`); });
  });
  const tap = (i: number) => {
    if (over) return;
    if (!blinks) { t.querySelector('[data-said]')!.textContent = 'Press Blink first.'; return; }
    if (i !== odd) { sfx.bad(); t.querySelector('[data-said]')!.textContent = 'Not that one. Blink again as often as you like.'; return; }
    over = true; b.hidden = true; sfx.good(); said(t, 'That one. A blink is enough to hide a big change.', ask);
    if (!reduced()) r.animate([{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], { duration: 460, easing: 'ease-out' });
  };
  rects.forEach((x, i) => { x.addEventListener('click', () => tap(i)); x.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } }); });
}
