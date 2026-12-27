// Atlas: cut-out countries you put back on a blank map. The page and the Arcade field share this board.
// Maps come from src/data/games/atlas.json (scripts/make-atlas.mjs). Positions are map units: 1000 across.
import { unplayed, startOver, seenIn, read, write } from './common.ts';

export interface Piece { id: string; name: string; capital?: string; box: [number, number, number, number]; tone: number; d: string }
export interface AtlasMap { id: string; name: string; w: number; h: number; k: number; x: number; y: number; centre: [number, number]; dock: [number, number]; around: string; pieces: Piece[] }
export const SLUG = 'atlas', PER_ROUND = 6;

// ---------- rules ----------
const mid = ([a, b, c, d]: Piece['box']) => [(a + c) / 2, (b + d) / 2] as const;
/** How far off still counts. Wider for big countries, and once the outline is showing. */
export const reach = (p: Piece, outlined = false) => Math.max(34, Math.min(80, 0.22 * Math.min(p.box[2] - p.box[0], p.box[3] - p.box[1]))) * (outlined ? 1.4 : 1);
/** Where a new piece waits: open sea, moved in just enough to be whole. Given as the shift from its true place. */
export function dockAt(m: AtlasMap, p: Piece): [number, number] {
  const [cx, cy] = mid(p.box), hw = (p.box[2] - p.box[0]) / 2 + 12, hh = (p.box[3] - p.box[1]) / 2 + 12;
  const keep = (v: number, half: number, size: number) => (half * 2 > size ? size / 2 : Math.max(half, Math.min(size - half, v)));
  return [keep(m.dock[0] * m.w, hw, m.w) - cx, keep(m.dock[1] * m.h, hh, m.h) - cy];
}
const RAD = Math.PI / 180;
/** Map point to longitude and latitude in radians (Lambert azimuthal equal-area, undone). */
export function unproject(m: AtlasMap, px: number, py: number): [number, number] {
  const x = (px - m.x) / m.k, y = (m.y - py) / m.k, r = Math.hypot(x, y), la0 = m.centre[1] * RAD, lo0 = m.centre[0] * RAD;
  if (!r) return [lo0, la0];
  const c = 2 * Math.asin(Math.min(1, r / 2)), s = Math.sin(c), k = Math.cos(c);
  return [lo0 + Math.atan2(x * s, r * k * Math.cos(la0) - y * s * Math.sin(la0)), Math.asin(k * Math.sin(la0) + (y * s * Math.cos(la0)) / r)];
}
const WAYS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
/** From where the piece was dropped, how far and which way its true place is. */
export function wayTo(m: AtlasMap, p: Piece, dx: number, dy: number) {
  const [cx, cy] = mid(p.box), [lo1, la1] = unproject(m, cx + dx, cy + dy), [lo2, la2] = unproject(m, cx, cy), dl = lo2 - lo1;
  const km = 6371 * 2 * Math.asin(Math.sqrt(Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dl / 2) ** 2));
  const turn = Math.atan2(Math.sin(dl) * Math.cos(la2), Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dl)) / RAD;
  return { km, way: WAYS[Math.round((turn + 360) / 45) % 8] };
}
export const missText = (m: AtlasMap, p: Piece, dx: number, dy: number) => {
  const { km, way } = wayTo(m, p, dx, dy);
  return `${p.name} is about ${(km < 1000 ? Math.max(50, Math.round(km / 50) * 50) : Math.round(km / 100) * 100).toLocaleString('en-GB')} km further ${way}.`;
};
export const about = (p: Piece) => `${p.name}.${p.capital ? ` ${/,| and /.test(p.capital) ? 'Capitals' : 'Capital'}: ${p.capital}.` : ''}`;

/** The next pieces of a map: the biggest one left first, so a round opens with an easy win, then any. */
export function dealMap(m: AtlasMap, n = PER_ROUND, r = Math.random): Piece[] {
  const left = unplayed(SLUG, m.pieces, (p) => p.id), out = left.splice(0, 1); // pieces are kept in order of size
  while (out.length < n && left.length) out.push(left.splice(Math.floor(r() * left.length), 1)[0]);
  return out;
}
/** Take one map apart again, and leave the others alone. Only ever from a button. */
export function clearMap(m: AtlasMap) {
  const mine = new Set(m.pieces.map((p) => p.id)), rest = seenIn(SLUG).filter((k) => !mine.has(k));
  startOver(SLUG); write(SLUG, { extra: { ...read(SLUG).extra, seen: rest } });
}

// ---------- the board ----------
const NS = 'http://www.w3.org/2000/svg';
export interface Board {
  show(m: AtlasMap, placed: Set<string>): void;
  hold(p: Piece): void;
  outline(): void;
  outlined(): boolean;
  focus(): void;
  clear(): void;
}
/** `drop` runs when the held piece is let go away from its place, `fit` when it lands, `ask` when a placed one is tapped. */
export function mountAtlas(svg: SVGSVGElement, on: { drop(p: Piece, dx: number, dy: number): void; fit(p: Piece, keys: boolean): void; ask?(p: Piece): void; lift?(): void }): Board {
  const el = (tag: string, a: Record<string, string | number>, to: Element) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, String(a[k])); to.appendChild(e); return e; };
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let m: AtlasMap, p: Piece | null = null, g: SVGElement | null = null, ghost: Element | null = null, done: Element, top: Element;
  let x = 0, y = 0, grab: { id: number; ox: number; oy: number; x0: number; y0: number; moved: boolean; on0: Element } | null = null, dragged = false;
  const at = (e: { clientX: number; clientY: number }) => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse()); return [q.x, q.y]; };
  const px = () => 1 / (svg.getScreenCTM()?.a || 1); // map units in one screen pixel
  const move = () => { g!.style.transform = `translate(${x}px, ${y}px)`; };
  const near = (e: { clientX: number; clientY: number }) => { if (!p) return false; const [qx, qy] = at(e), pad = 24 * px(), b = p.box; return qx > b[0] + x - pad && qx < b[2] + x + pad && qy > b[1] + y - pad && qy < b[3] + y + pad; };
  const lay = (q: Piece) => el('path', { d: q.d, class: `at-p t${q.tone}`, 'data-id': q.id, 'fill-rule': 'evenodd' }, done);

  function land(keys: boolean) {
    const q = p!, held = g!; p = null; g = null; ghost?.remove(); ghost = null; held.classList.remove('up'); held.removeAttribute('tabindex');
    const end = () => { held.remove(); };
    lay(q);
    if (still()) end(); else { held.classList.add('home'); held.style.transform = 'translate(0px, 0px)'; setTimeout(end, 200); }
    on.fit(q, keys);
  }
  function letGo(keys = false) {
    if (!p) return;
    if (Math.hypot(x, y) <= reach(p, !!ghost)) return land(keys);
    on.drop(p, x, y);
  }
  /** Keep the middle of the piece on the map. */
  const hem = () => { const [cx, cy] = mid(p!.box); x = Math.max(-cx, Math.min(m.w - cx, x)); y = Math.max(-cy, Math.min(m.h - cy, y)); };

  // A finger on the piece moves the piece; a finger anywhere else still scrolls the page. Browsers ignore touch-action
  // on parts of an SVG, so the scroll is stopped here.
  svg.addEventListener('touchstart', (e) => { if (e.touches.length === 1 && near(e.touches[0])) e.preventDefault(); }, { passive: false });
  svg.addEventListener('pointerdown', (e) => {
    dragged = false; if (!p || grab || e.button || !near(e)) return;
    const [qx, qy] = at(e), u = px(), b = p.box, tall = (b[3] - b[1]) / u;
    grab = { id: e.pointerId, ox: x - qx, oy: y - qy, x0: e.clientX, y0: e.clientY, moved: false, on0: e.target as Element };
    // A small piece would vanish under the finger, so it rides above it.
    if (e.pointerType === 'touch' && tall < 110) grab.oy = -(b[3] + 34 * u);
    svg.setPointerCapture(e.pointerId); g!.classList.add('up'); on.lift?.();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id || !p) return;
    if (!grab.moved && Math.hypot(e.clientX - grab.x0, e.clientY - grab.y0) < 5) return;
    grab.moved = dragged = true; const [qx, qy] = at(e); x = qx + grab.ox; y = qy + grab.oy; hem(); move();
  });
  // No dragging needed: tap a spot and the piece goes there. Tap a placed piece to be told its name.
  function tap(e: { clientX: number; clientY: number }, on0: Element) {
    const hit = on0.closest('.at-p'), q = hit && m.pieces.find((k) => k.id === hit.getAttribute('data-id'));
    if (q) return on.ask?.(q);
    if (!p || on0.closest('.at-held')) return;
    const [qx, qy] = at(e), [cx, cy] = mid(p.box); x = qx - cx; y = qy - cy; hem();
    g!.classList.add('fly'); move(); const mine = g; setTimeout(() => { if (g !== mine) return; g!.classList.remove('fly'); letGo(); }, still() ? 0 : 260);
  }
  const up = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    const { moved, on0 } = grab; grab = null; g?.classList.remove('up'); if (e.type !== 'pointerup') return;
    // A tap close to the waiting piece, but not on it, is still a tap on the map.
    if (moved) letGo(); else { dragged = true; tap(e, on0); }
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('click', (e) => { if (dragged) { dragged = false; return; } tap(e, e.target as Element); });
  svg.addEventListener('keydown', (e) => {
    if (!p || e.target !== g) return;
    const s = e.shiftKey ? 8 : 26, k = ({ ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] } as Record<string, number[]>)[e.key];
    if (k) { x += k[0]; y += k[1]; hem(); move(); } else if (e.key === 'Enter' || e.key === ' ') letGo(true); else return;
    e.preventDefault(); e.stopPropagation();
  });

  return {
    show(map, placed) {
      m = map; p = null; g = null; ghost = null; grab = null; svg.textContent = ''; svg.setAttribute('viewBox', `0 0 ${m.w} ${m.h}`);
      el('path', { d: m.around, class: 'at-around', 'fill-rule': 'evenodd' }, svg);
      el('path', { d: m.pieces.map((q) => q.d).join(''), class: 'at-blank' }, svg);
      done = el('g', {}, svg); top = el('g', {}, svg);
      for (const q of m.pieces) if (placed.has(q.id)) lay(q);
    },
    hold(q) {
      done.querySelector(`[data-id="${q.id}"]`)?.remove(); ghost?.remove(); ghost = null; p = q; [x, y] = dockAt(m, q);
      g = el('g', { class: 'at-held', tabindex: 0, role: 'button', 'aria-roledescription': 'map piece', 'aria-label': `${q.name}. Arrow keys move it, Enter drops it.` }, top) as SVGElement;
      el('path', { d: q.d, 'fill-rule': 'evenodd' }, g); move();
      if (!still()) (g.firstChild as SVGElement).animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.75,.25,1)' });
    },
    outline() { if (p && !ghost) { ghost = el('path', { d: p.d, class: 'at-ghost' }, done); } },
    outlined: () => !!ghost,
    focus: () => g?.focus({ preventScroll: true }),
    clear() { g?.remove(); ghost?.remove(); p = null; g = null; ghost = null; },
  };
}
