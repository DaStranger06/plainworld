// The Arcade page's nine small games. Each is one question, answered on the spot, with a link to carry on.
import { dailyPick, readAll, reduced, sfx, todayKey, tone, hold, buzz } from './common';
import { judge, tilt, MAX, type Pair } from './balance';
import { mountScale, pourButton } from './scale';
import { fit } from './sky';
import { decode, pretty, DASH, GAP } from './morse';
import { words, val } from './words';
import { WORLDS } from '../../data/games/worlds';

const D = (window as any).__arc;
const one = <T,>(slug: string, pool: T[]): T => dailyPick(`hub-${slug}`, pool, 1)[0];
const root = (slug: string) => document.querySelector<HTMLElement>(`.toy[data-slug="${slug}"]`)!;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const NS = 'http://www.w3.org/2000/svg';
const make = (tag: string, a: Record<string, string | number>, to: Element) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, String(a[k])); to.appendChild(e); return e; };

/** Say what happened and offer the full game. */
function said(t: HTMLElement, text: string) {
  const p = t.querySelector<HTMLElement>('[data-said]')!, name = WORLDS.find((w) => w.slug === t.dataset.slug)!.name;
  const a = document.createElement('a'); a.href = t.querySelector<HTMLAnchorElement>('h2 a')!.href; a.textContent = `Play ${name}`;
  p.replaceChildren(text + ' ', a);
}
const done = readAll();
for (const w of WORLDS) if (done[w.slug]?.last === todayKey() && w.slug !== 'lighthouse') {
  const l = root(w.slug).querySelector('[data-line]')!; l.textContent = `${l.textContent} You played today.`;
}

// ---------- Balance ----------
{
  const t = root('balance'), p = one('balance', D.balance) as Pair, scale = mountScale(t.querySelector('[data-scale]')!);
  const out = t.querySelector('[data-count]')!, go = t.querySelector<HTMLButtonElement>('[data-go]')!;
  const less = t.querySelector<HTMLButtonElement>('[data-less]')!, more = t.querySelector<HTMLButtonElement>('[data-one]')!;
  let n = 0;
  t.querySelector('[data-line]')!.textContent = `How many ${p.small.many} weigh the same as ${p.big.one}?`;
  scale.name(p.big.one.replace(/^(an?|the) /, ''));
  const set = (k: number) => { n = Math.max(0, Math.min(MAX, k)); out.textContent = String(n); scale.load(n); go.disabled = !n; };
  const add = (k: number) => { if (n + k < 0 || n + k > MAX) return; set(n + k); scale.tip(0); tone(210 + n * 7, 70, 'triangle', 0.06); buzz(5); };
  pourButton(more, () => add(1)); less.addEventListener('click', () => add(-1));
  t.querySelector('[data-scale]')!.addEventListener('click', () => add(1));
  go.addEventListener('click', () => {
    const how = judge(p, n); scale.tip(tilt(p, n));
    if (how === 'level') sfx.good(); else tone(150, 260, 'sine', 0.08);
    said(t, how === 'level' ? `Level. ${cap(p.big.one)}: ${p.big.say}.` : `${n < p.n ? 'Too light. Add some' : 'Too heavy. Take some off'} and try again.`);
  });
  set(3);
}

// ---------- Night sky ----------
{
  const t = root('night-sky'), c = one('sky', D.sky) as any, svg = t.querySelector<SVGSVGElement>('[data-sky]')!;
  const pts = fit(c.pts, 600, 400, 70, 60), lit = new Set<number>();
  const lines = c.lines.map(([a, b]: number[]) => make('line', { x1: pts[a].x, y1: pts[a].y, x2: pts[b].x, y2: pts[b].y, pathLength: 1 }, svg));
  const stars = pts.map((s, i) => {
    const g = make('g', { class: 'st', tabindex: 0, role: 'button', 'aria-label': `Star ${i + 1}` }, svg);
    make('circle', { cx: s.x, cy: s.y, r: 34, class: 'hit' }, g); make('circle', { cx: s.x, cy: s.y, r: Math.max(5, 12 - c.mag[i] * 1.8), class: 'core' }, g);
    return g;
  });
  const light = (i: number) => {
    if (lit.has(i)) return;
    lit.add(i); stars[i].classList.add('lit'); tone(440 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][lit.size - 1] / 12), 420, 'sine', 0.05); buzz(6);
    c.lines.forEach(([a, b]: number[], k: number) => { if (lit.has(a) && lit.has(b)) lines[k].classList.add('on'); });
    if (lit.size === pts.length) said(t, `${c.name}: ${c.meaning[0].toLowerCase() + c.meaning.slice(1)}.`);
  };
  const at = (e: PointerEvent) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse()); pts.forEach((s, i) => { if (Math.hypot(s.x - q.x, s.y - q.y) < 34) light(i); }); };
  svg.addEventListener('pointerdown', at); svg.addEventListener('pointermove', at);
  stars.forEach((g, i) => g.addEventListener('keydown', (e) => { const k = (e as KeyboardEvent).key; if (k === 'Enter' || k === ' ') { e.preventDefault(); light(i); } }));
}

// ---------- Myth or fact ----------
{
  const t = root('myth-or-fact'), c = one('myth', D.myth) as { s: string; fact: boolean; why: string }, card = t.querySelector<HTMLElement>('[data-card]')!;
  const row = t.querySelector<HTMLElement>('.toy-row')!, text = card.querySelector('p')!;
  text.textContent = c.s;
  let x0 = 0, y0 = 0, dx = 0, drag = false, over = false;
  const say = (fact: boolean) => {
    if (over) return; over = true; row.hidden = true; card.classList.add('done');
    const ok = fact === c.fact; if (ok) sfx.good(); else sfx.bad();
    const show = () => { text.textContent = c.why; card.style.transform = ''; said(t, `${ok ? 'Yes' : 'Not quite'}, it is a ${c.fact ? 'fact' : 'myth'}.`); };
    if (reduced()) return show();
    const side = fact ? 1 : -1;
    card.animate([{ transform: card.style.transform || 'none' }, { transform: `translateX(${side * 120}%) rotate(${side * 16}deg)`, opacity: 0 }], { duration: 260, easing: 'ease-in' }).onfinish = () => { show(); card.animate([{ transform: 'translateY(24px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.75,.25,1)' }); };
  };
  row.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-say]'); if (b) say(b.dataset.say === 'fact'); });
  card.addEventListener('pointerdown', (e) => { if (over) return; drag = true; x0 = e.clientX; y0 = e.clientY; dx = 0; card.setPointerCapture(e.pointerId); });
  card.addEventListener('pointermove', (e) => { if (!drag) return; dx = e.clientX - x0; card.style.transform = `translate(${dx}px, ${(e.clientY - y0) * 0.2}px) rotate(${dx * 0.05}deg)`; });
  const drop = () => { if (!drag) return; drag = false; if (Math.abs(dx) > 80) say(dx > 0); else { card.style.transition = 'transform 260ms'; card.style.transform = ''; setTimeout(() => (card.style.transition = ''), 260); } };
  card.addEventListener('pointerup', drop); card.addEventListener('pointercancel', () => { dx = 0; drop(); });
}

// ---------- Ballpark ----------
{
  const t = root('ballpark'), g = one('ballpark', D.ballpark) as { q: string; a: number; unit: string }, r = t.querySelector<HTMLInputElement>('[data-range]')!;
  const num = t.querySelector('[data-num]')!, go = t.querySelector<HTMLButtonElement>('[data-go]')!, hi = Math.min(10, Math.ceil(Math.log10(g.a)) + 2);
  t.querySelector('[data-q]')!.textContent = g.q;
  let tick = 0;
  const v = () => val((+r.value / 1000) * hi);
  const paint = () => { num.textContent = words(v()); r.setAttribute('aria-valuetext', `${words(v())} ${g.unit}`); const k = Math.floor(+r.value / 20); if (k !== tick) { tick = k; } };
  r.addEventListener('input', () => { const was = tick; paint(); if (tick !== was) { sfx.tick(); buzz(3); } });
  go.addEventListener('click', () => {
    const you = v(), x = Math.max(you / g.a, g.a / you), from = +r.value, to = (Math.log10(g.a) / hi) * 1000, t0 = performance.now();
    go.hidden = true; r.disabled = true; if (x < 2) sfx.good(); else sfx.bad();
    said(t, `${x <= 1.1 ? 'Spot on' : x < 2 ? 'Close' : you > g.a ? 'Smaller than that' : 'Bigger than that'}. It is ${words(g.a)} ${g.unit}.`);
    const glide = (n: number) => { const k = reduced() ? 1 : Math.min(1, (n - t0) / 900), p = from + (to - from) * (1 - (1 - k) ** 3); r.value = String(p); num.textContent = k < 1 ? words(v()) : words(g.a); if (k < 1) requestAnimationFrame(glide); };
    requestAnimationFrame(glide);
  });
  paint();
}

// ---------- Quartets: the odd one out ----------
{
  const t = root('quartets'), p = one('odd', D.odd) as { name: string; odd: string; other: string; tiles: string[] }, box = t.querySelector('[data-tiles]')!;
  for (const w of p.tiles) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = w; box.appendChild(b);
    b.addEventListener('click', () => {
      box.querySelectorAll('button').forEach((x) => { x.disabled = true; x.classList.toggle('odd', x.textContent === p.odd); });
      if (w === p.odd) sfx.good(); else sfx.bad();
      said(t, `${w === p.odd ? 'Yes' : 'Not quite'}. The three are “${p.name}”. ${p.odd} belongs with “${p.other}”.`);
    });
  }
}

// ---------- Even split: one row ----------
{
  const t = root('even-split'), box = t.querySelector('[data-cells]')!;
  const row: (0 | 1 | null)[] = one('split', [[0, null, null, 1, null, null], [null, 0, 0, null, null, null], [null, null, 1, null, 1, null], [null, 1, null, null, 0, null]] as (0 | 1 | null)[][]).slice();
  const cells = row.map((v, i) => {
    const b = document.createElement('button'); b.type = 'button'; if (v != null) b.classList.add('fixed'); box.appendChild(b);
    b.addEventListener('click', () => { if (b.classList.contains('fixed')) return; row[i] = row[i] === 0 ? 1 : 0; sfx.tick(); buzz(5); paint(); check(); });
    return b;
  });
  const paint = () => cells.forEach((b, i) => { b.dataset.v = row[i] == null ? '' : String(row[i]); b.setAttribute('aria-label', `Tile ${i + 1}: ${row[i] == null ? 'empty' : row[i] ? 'black' : 'red'}${b.classList.contains('fixed') ? ', fixed' : ''}`); });
  function check() {
    if (row.includes(null) || row.filter((v) => v === 0).length !== 3 || row.some((v, i) => i > 1 && v === row[i - 1] && v === row[i - 2])) return;
    cells.forEach((b, i) => { b.classList.add('fixed'); if (!reduced()) b.animate([{ transform: 'none' }, { transform: 'translateY(-14px)' }, { transform: 'none' }], { duration: 420, delay: i * 60, easing: 'ease-out' }); });
    sfx.good(); said(t, 'That row works. Now try six of them.');
  }
  paint();
}

// ---------- Sooner ----------
{
  const t = root('sooner'), pair = one('sooner', D.sooner) as { e: string; y: number }[], box = t.querySelector('[data-pair]')!;
  const yr = (y: number) => (y < 0 ? `${-y} BC` : String(y)), first = Math.min(pair[0].y, pair[1].y);
  const bs = pair.map((e) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = e.e; box.appendChild(b); return b; });
  bs.forEach((b, i) => b.addEventListener('click', () => {
    const ok = pair[i].y === first; if (ok) sfx.good(); else sfx.bad();
    const gap = Math.abs(pair[0].y - pair[1].y);
    // Swap places if need be, sliding, so the older one ends on top.
    const tops = bs.map((x) => x.getBoundingClientRect().top);
    bs.forEach((x, k) => { x.disabled = true; const y = document.createElement('b'); y.textContent = yr(pair[k].y); x.prepend(y); });
    if (pair[0].y !== first) box.prepend(bs[1]);
    if (!reduced()) bs.forEach((x, k) => x.animate([{ transform: `translateY(${tops[k] - x.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.75,.25,1)' }));
    said(t, `${ok ? 'Yes' : 'The other one'}, by ${gap.toLocaleString('en-GB')} years.`);
  }));
}

// ---------- Lighthouse: hold the lamp ----------
{
  const t = root('lighthouse'), box = t.querySelector<HTMLElement>('.lh')!, key = t.querySelector<HTMLButtonElement>('[data-key]')!;
  const text = t.querySelector('[data-text]')!, code = t.querySelector('[data-code]')!;
  let sym = '', word = '', at = 0, gap = 0, stop: () => void = () => {};
  const down = () => { if (at) return; clearTimeout(gap); at = performance.now(); box.classList.add('lit'); stop = hold(520); };
  const up = () => {
    if (!at) return; const ms = performance.now() - at; at = 0; box.classList.remove('lit'); stop();
    if (!word) text.textContent = '';
    sym += ms < DASH ? '.' : '-'; code.textContent = pretty(sym);
    gap = window.setTimeout(() => { word = (word + decode(sym)).slice(-8); sym = ''; text.textContent = word; if (word.endsWith('SOS')) { sfx.good(); said(t, 'SOS, sent.'); } }, GAP);
  };
  key.addEventListener('pointerdown', (e) => { key.setPointerCapture(e.pointerId); down(); }); key.addEventListener('pointerup', up); key.addEventListener('pointercancel', up);
  key.addEventListener('contextmenu', (e) => e.preventDefault()); key.addEventListener('blur', up);
  key.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) down(); } });
  key.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
}

// ---------- Flicker: what changed in the blink? ----------
{
  const t = root('flicker'), svg = t.querySelector<SVGSVGElement>('[data-city]')!, b = t.querySelector<HTMLButtonElement>('[data-blink]')!;
  const rects = [...svg.querySelectorAll<SVGRectElement>('rect')], pick = Math.floor(Math.random() * rects.length), r = rects[pick];
  const h = +r.getAttribute('height')!, alt = h > 130 ? h - 44 : h + 44;
  let on = false, blinks = 0, over = false;
  const size = (k: number) => { r.setAttribute('height', String(k)); r.setAttribute('y', String(240 - k)); };
  b.addEventListener('click', () => {
    if (b.disabled) return; b.disabled = true; svg.classList.add('shut'); blinks++;
    setTimeout(() => { on = !on; size(on ? alt : h); svg.classList.remove('shut'); b.disabled = false; }, 320);
    if (blinks === 1) rects.forEach((x, i) => { x.setAttribute('tabindex', '0'); x.setAttribute('role', 'button'); x.setAttribute('aria-label', `Building ${i + 1}`); });
  });
  const tap = (i: number) => {
    if (over) return;
    if (!blinks) { t.querySelector('[data-said]')!.textContent = 'Press Blink first.'; return; }
    if (i !== pick) { sfx.bad(); t.querySelector('[data-said]')!.textContent = 'Not that one. Blink again as often as you like.'; return; }
    over = true; b.hidden = true; sfx.good(); said(t, 'That one. A blink is enough to hide a big change.');
    if (!reduced()) r.animate([{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], { duration: 460, easing: 'ease-out' });
  };
  rects.forEach((x, i) => { x.addEventListener('click', () => tap(i)); x.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } }); });
}
