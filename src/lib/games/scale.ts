// The scale you touch: a beam on a post, one heavy thing on the left pan, a pile of small ones on the right.
// The beam is held still until you let go, then swings and settles. Used by Balance and by the Arcade page.
import { pile } from './balance';
import { reduced } from './common';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag: string, a: Record<string, string | number>, parent?: Element) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, String(a[k])); parent?.appendChild(e); return e as SVGGraphicsElement; };
// A cast weight with a knob, drawn on a 1 x 0.92 box standing on y = 0.
const WEIGHT = 'M-.44 0L-.36-.6Q-.35-.66-.28-.66H-.1V-.72A.13.13 0 1 1 .1-.72V-.66H.28Q.35-.66.36-.6L.44 0Z';
const CX = 320, CY = 92, ARM = 208, DROP = 176, PAN = 196;

export function mountScale(svg: SVGSVGElement) {
  svg.setAttribute('viewBox', '0 0 640 400');
  svg.textContent = '';
  el('path', { d: `M${CX - 9} ${CY}h18l6 276h-30z`, class: 'sc-post' }, svg);
  el('path', { d: `M${CX - 92} 368h184a10 10 0 0 1 10 10v8h-204v-8a10 10 0 0 1 10-10z`, class: 'sc-post' }, svg);
  const beam = el('g', {}, svg);
  el('path', { d: `M${-ARM - 8}-5Q0-26 ${ARM + 8}-5V5Q0 14 ${-ARM - 8} 5Z`, class: 'sc-beam' }, beam);
  el('circle', { r: 13, cx: CX, cy: CY - 4, class: 'sc-pin' }, svg);
  const side = () => {
    const g = el('g', {}, svg);
    el('path', { d: `M0 0L${-PAN / 2 + 8} ${DROP}M0 0L${PAN / 2 - 8} ${DROP}`, class: 'sc-cord' }, g);
    const load = el('g', { transform: `translate(0 ${DROP})` }, g);
    el('path', { d: `M${-PAN / 2} ${DROP}h${PAN}q-14 26-46 26h${-(PAN - 92)}q-32 0-46-26z`, class: 'sc-pan' }, g);
    return { g, load };
  };
  const L = side(), R = side();
  const big = el('g', {}, L.load);
  el('path', { d: WEIGHT, transform: 'scale(150)', class: 'sc-weight' }, big);
  const label = el('text', { 'text-anchor': 'middle', class: 'sc-label' }, big);
  let a = 0, v = 0, to = 0, raf = 0, last = 0, items: SVGGraphicsElement[] = [];

  function place() {
    const r = (a * Math.PI) / 180, dx = Math.cos(r) * ARM, dy = Math.sin(r) * ARM;
    beam.setAttribute('transform', `translate(${CX} ${CY}) rotate(${a.toFixed(3)})`);
    L.g.setAttribute('transform', `translate(${(CX - dx).toFixed(2)} ${(CY - dy).toFixed(2)})`);
    R.g.setAttribute('transform', `translate(${(CX + dx).toFixed(2)} ${(CY + dy).toFixed(2)})`);
  }
  function swing(t: number) {
    // Fixed small steps, so the swing looks the same on slow and fast screens.
    let dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    for (; dt > 0; dt -= 0.004) { v += (-(a - to) * 26 - v * 3.1) * 0.004; a += v * 0.004; }
    place();
    if (Math.abs(a - to) > 0.02 || Math.abs(v) > 0.05) raf = requestAnimationFrame(swing); else { a = to; v = 0; raf = 0; place(); }
  }
  place();
  return {
    /** Name the heavy thing: up to three short lines cut into the weight. */
    name(text: string) {
      label.textContent = '';
      const lines: string[] = [];
      for (const w of text.split(' ')) { const i = lines.length - 1; if (i >= 0 && (lines[i] + ' ' + w).length <= 10) lines[i] += ` ${w}`; else lines.push(w); }
      const size = Math.min(23, 190 / Math.max(...lines.map((l) => l.length)));
      label.setAttribute('font-size', String(size));
      lines.forEach((l, i) => { const s = el('tspan', { x: 0, y: -48 + (i - (lines.length - 1) / 2) * size * 1.08 + size * 0.35 }, label); s.textContent = l; });
    },
    /** Show n small weights on the right pan. New ones drop in. */
    load(n: number) {
      const spots = pile(n, PAN - 22);
      while (items.length > n) items.pop()!.remove();
      spots.forEach((s, i) => {
        const fresh = !items[i];
        const e = (items[i] ??= el('path', { d: WEIGHT, class: 'sc-small' }, R.load));
        e.setAttribute('transform', `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) scale(${(s.w * 0.98).toFixed(2)})`);
        if (fresh && !reduced()) { e.style.animation = 'none'; void e.getBoundingClientRect(); e.style.animation = ''; e.classList.add('drop'); }
      });
    },
    /** Let the beam go: it swings towards `deg` and settles. */
    tip(deg: number) { to = deg; if (reduced()) { a = to; v = 0; return place(); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(swing); } },
  };
}

/** Press to add one; keep holding to pour, a little faster as it goes. */
export function pourButton(b: HTMLButtonElement, add: () => void) {
  let t = 0, held = false;
  const stop = () => clearTimeout(t);
  b.addEventListener('pointerdown', (e) => { if (b.disabled || e.button) return; held = false; let gap = 170; const go = () => { if (b.disabled) return; held = true; add(); gap = Math.max(60, gap * 0.9); t = window.setTimeout(go, gap); }; t = window.setTimeout(go, 380); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'blur'] as const) b.addEventListener(n, stop);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('click', () => { stop(); if (!held) add(); held = false; });
}
