// The one big thing to touch on the home page: pull the sun along its real path for today, where the visitor is.
// The sky, hills and words go through dawn, day, dusk and night as it moves, and the moment gets its name.
//
// How it stays smooth on a cheap phone: the scene is copied once per light (night, golden, day) and the copies only
// fade over each other. Recolouring the grainy hills on every frame would redraw their paper texture each time.
import type { Ambient } from './ambient';
import { altAt, clock, daylightText, lightMix, phaseName, sunDay, type SunDay } from './sun-day';

type L = 'night' | 'golden' | 'day';
const LIGHTS: L[] = ['night', 'golden', 'day'];
const VARS = ['sky', 'sky2', 'cloud', 'disc', 'far', 'mid', 'near', 'water', 'key', 'crown', 'snow', 'kash', 'sail', 'trunk', 'ink', 'ink-2', 'chop'].map((v) => `--pr-${v}`);
/** What the header and the words use, set on the page itself. The sky goes with them: the Menu button prints its word in it. */
const INKS = ['--pr-ink', '--pr-ink-2', '--pr-chop', '--pr-sky', '--pr-sky2'];
const EDGE = 44; // room for a thumb at both ends of the day

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.trim().slice(i, i + 2), 16));
const lum = (c: number[]) => { const [r, g, b] = c.map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

export function startSunDrag(stage: HTMLElement) {
  const root = document.documentElement; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = <T extends Element = HTMLElement>(s: string) => stage.querySelector<T & HTMLElement>(s)!;
  const disc = $('.sun-disc'), grip = $('.sun-grip'), tag = $('.sun-tag') as unknown as HTMLButtonElement, path = $<SVGSVGElement>('.sun-path'), line = path.querySelector('path')!;
  const big = $('.sun-read'), bigT = $('.sun-time'), bigN = $('.sun-name'), bigD = $('.sun-len');
  let amb: Ambient | null = null, day: SunDay, now = 0, m = 0, W = 0, H = 0, horizon = 0, up = 0, deep = 0, floor = 0, slipAt = [0, 0];
  let cols: Record<L, Record<string, string>> | null = null, plates: Record<L, HTMLElement[]> | null = null, moved = false, dragging = false, raf = 0, quiet = 0;

  const minutesNow = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const midnight = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const altOf = (min: number) => altAt(day, min, amb!.lat, amb!.lon);
  const xOf = (min: number) => EDGE + (min / 1440) * (W - EDGE * 2);
  // Below the horizon the path flattens out, so midnight still fits above the fact slip and the line has no kink.
  const yOf = (alt: number) => horizon - (alt > 0 ? alt * up : -deep * (1 - Math.exp((alt * up) / deep)));

  function measure() {
    if (!amb) return;
    const r = stage.getBoundingClientRect(); W = r.width; H = r.height;
    // The ridge the sun sets behind, in the print's own 1440 by 900 drawing (it fills the stage, pinned to the bottom).
    const k = Math.max(W / 1440, H / 900); horizon = H - (900 - (amb.country === 'BD' ? 600 : 470)) * k;
    const copy = $('.hero-copy'), slip = $('.fact-card'); floor = copy.offsetTop + copy.offsetHeight;
    up = Math.min((horizon - 100) / 45, (horizon - H * 0.28) / Math.max(1, day.max));
    slipAt = [slip.offsetLeft, slip.offsetTop]; deep = Math.max(50, Math.min(H * 0.2, (W < 700 ? slipAt[1] : H * 0.7) - 50 - horizon));
    path.setAttribute('viewBox', `0 0 ${W} ${H}`);
    line.setAttribute('d', day.alts.map((a, i) => `${i ? 'L' : 'M'}${xOf(i * 10).toFixed(1)} ${yOf(a).toFixed(1)}`).join(''));
    path.querySelector('line')!.setAttribute('y1', String(horizon)); path.querySelector('line')!.setAttribute('y2', String(horizon)); path.querySelector('line')!.setAttribute('x2', String(W));
    place(m);
  }

  /** Put the sun at a minute of the day. Colours only follow once the visitor has moved it. */
  function place(min: number) {
    if (!amb) return;
    m = Math.max(0, Math.min(1439, min)); const alt = altOf(m), x = xOf(m), y = yOf(alt);
    disc.style.transform = grip.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    // The tag hangs under the sun, but never over the day's quote or the fact slip.
    const half = tag.offsetWidth / 2 + 8, tx = Math.max(half, Math.min(W - half, x));
    const under = Math.max(y + 40, dragging ? 0 : floor + 10), hits = under + 44 > slipAt[1] && tx + half > slipAt[0];
    const ty = !hits ? under : y - 84 > floor ? y - 84 : floor + 48 < slipAt[1] ? floor + 2 : y - 84;
    tag.style.visibility = !moved && hits && ty < floor ? 'hidden' : ''; // no room on a very short screen: the hint gives way to the quote
    tag.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) translateX(-50%)`;
    grip.classList.toggle('under', alt < -0.8);
    const name = phaseName(day, m, alt);
    grip.setAttribute('aria-valuenow', String(Math.round(m))); grip.setAttribute('aria-valuetext', `${clock(m)}, ${name}`);
    if (bigT.textContent !== clock(m)) bigT.textContent = clock(m);
    if (bigN.textContent !== name) bigN.textContent = name;
    if (moved) paint(alt);
  }

  // Read each light's colours straight from the stylesheet, so season, place and weather all count.
  function readColours() {
    const was = root.dataset.light; const out = {} as Record<L, Record<string, string>>;
    for (const l of LIGHTS) { root.dataset.light = l; const cs = getComputedStyle(root); out[l] = Object.fromEntries(VARS.map((v) => [v, cs.getPropertyValue(v).trim()])); }
    root.dataset.light = was; return out;
  }
  function build() {
    drop(); cols = readColours(); plates = { night: [], golden: [], day: [] };
    for (const l of LIGHTS) {
      const sky = document.createElement('div'); sky.className = 'sun-plate sun-sky'; $('.sun-skies').append(sky); plates[l].push(sky);
      for (const src of stage.querySelectorAll<SVGElement>(':scope > .pr:not(.sun-plate)')) {
        const c = src.cloneNode(true) as unknown as HTMLElement; c.classList.add('sun-plate', `lt-${l}`); c.querySelector('defs')?.remove();
        const last = plates[l === 'night' ? 'night' : l === 'golden' ? 'night' : 'golden'].filter((p) => p.classList.contains(src.classList[1])).pop();
        ((last ?? src) as Element).after(c); plates[l].push(c);
      }
      for (const p of plates[l]) for (const v of VARS) if (cols[l][v]) p.style.setProperty(v, cols[l][v]);
    }
  }
  function drop() { if (plates) for (const l of LIGHTS) plates[l].forEach((p) => p.remove()); plates = null; }

  function paint(alt: number) {
    if (!plates || !cols) return;
    const w = lightMix(alt);
    // Night lies at the bottom, golden over it, day on top: only the upper one of a pair has to fade.
    const show = { night: w.night > 0 ? 1 : 0, golden: w.day > 0 ? 1 : w.golden, day: w.day };
    for (const l of LIGHTS) for (const p of plates[l]) p.style.opacity = show[l].toFixed(3);
    const mix = (v: string) => [0, 1, 2].map((i) => LIGHTS.reduce((s, l) => s + rgb(cols![l][v])[i] * w[l], 0));
    disc.style.backgroundColor = w.night > 0.5 ? cols.golden['--pr-disc'] : `rgb(${mix('--pr-disc').map(Math.round)})`;
    // The words take whichever ink reads best on the sky as it is now.
    const skies = [mix('--pr-sky'), mix('--pr-sky2')];
    const best = LIGHTS.map((l) => [l, Math.min(...skies.map((s) => contrast(rgb(cols![l]['--pr-ink-2']), s)))] as const).sort((a, b) => b[1] - a[1])[0][0];
    for (const v of INKS) root.style.setProperty(v, cols[best][v]);
    dispatchEvent(new CustomEvent('pw-sun', { detail: { night: w.night, at: day.start + m * 60000 } }));
  }

  function begin() {
    cancelAnimationFrame(raf); clearTimeout(quiet);
    if (!moved) { build(); moved = true; stage.classList.add('sun-moved'); }
    bigD.textContent = daylightText(day); stage.classList.add('sun-live'); big.hidden = false;
  }
  function rest() {
    dragging = false; stage.classList.remove('sun-grab');
    tag.textContent = 'Back to now'; tag.disabled = false; place(m);
    clearTimeout(quiet); quiet = window.setTimeout(() => stage.classList.remove('sun-live'), 1800);
  }
  function home() {
    clearTimeout(quiet); stage.classList.remove('sun-live'); now = minutesNow();
    glide(m, now, still ? 0 : 1100, () => {
      moved = false; stage.classList.remove('sun-moved'); drop(); disc.style.backgroundColor = '';
      for (const v of INKS) root.style.removeProperty(v);
      dispatchEvent(new CustomEvent('pw-sun', { detail: null }));
      tag.textContent = 'Drag the sun'; tag.disabled = true; place(now);
    });
  }
  function glide(from: number, to: number, ms: number, done?: () => void) {
    cancelAnimationFrame(raf); if (!ms) { place(to); done?.(); return; }
    const t0 = performance.now();
    const go = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - k) ** 3; place(from + (to - from) * e); if (k < 1) raf = requestAnimationFrame(go); else done?.(); };
    raf = requestAnimationFrame(go);
  }

  // Drag from the sun, or sideways from anywhere in the scene. Up and down still scrolls the page.
  let id = -1, x0 = 0, m0 = 0, want = 0, onSun = false;
  const step = () => { raf = 0; const side = Math.sign(altOf(m) + 0.833); place(want); if (side !== Math.sign(altOf(m) + 0.833)) navigator.vibrate?.(10); };
  stage.addEventListener('pointerdown', (e) => {
    if (!amb || id !== -1 || e.button) return; const t = e.target as Element; delete stage.dataset.dragged;
    if (t.closest('a, button, .fact-card')) return;
    const r = stage.getBoundingClientRect(); onSun = Math.hypot(e.clientX - r.left - xOf(m), e.clientY - r.top - yOf(altOf(m))) < 46;
    if (e.pointerType === 'mouse' && !onSun && t.closest('blockquote')) return; // leave the quote selectable
    if (onSun && e.pointerType === 'mouse') e.preventDefault(); // no text selection while pulling
    id = e.pointerId; x0 = e.clientX; m0 = m;
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return; const dx = e.clientX - x0;
    if (!dragging) {
      if (Math.abs(dx) < (onSun ? 3 : 8)) return;
      begin(); m0 = m; x0 = e.clientX; dragging = true; stage.dataset.dragged = '1'; stage.classList.add('sun-grab'); tag.disabled = true; stage.setPointerCapture(id); raf = 0;
    }
    want = m0 + ((e.clientX - x0) / (W - EDGE * 2)) * 1440; if (!raf) raf = requestAnimationFrame(step);
  });
  const end = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; if (dragging) { if (raf) { cancelAnimationFrame(raf); step(); } rest(); } };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);

  grip.addEventListener('keydown', (e) => {
    if (!amb) return; if (e.key === 'Escape' && moved) { home(); return; }
    const by = ({ ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 60, PageDown: -60 } as Record<string, number>)[e.key];
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? 1439 : by ? m + by : null; if (to === null) return;
    e.preventDefault(); begin(); place(to); rest();
  });
  tag.addEventListener('click', () => { if (!moved) return; if (document.activeElement === tag) grip.focus({ preventScroll: true }); home(); });

  const take = (a: Ambient) => {
    const first = !amb; amb = a; day = sunDay(midnight(), a.lat, a.lon); if (!moved) m = now = minutesNow();
    measure(); if (moved) { build(); place(m); }
    if (first) {
      stage.classList.add('sun-ready'); place(m);
      // On arrival the sun travels its last two hours into place, so it is clear that it moves.
      if (!still) { stage.classList.add('sun-hello'); glide(Math.max(0, now - 130), now, 1500, () => setTimeout(() => stage.classList.remove('sun-hello'), 500)); }
    }
  };
  if ((window as any).__pwAmbient) take((window as any).__pwAmbient);
  addEventListener('pw-ambient', (e) => take((e as CustomEvent).detail));
  new ResizeObserver(measure).observe(stage); new ResizeObserver(measure).observe($('.hero-copy')); new ResizeObserver(measure).observe($('.fact-card'));
  setInterval(() => { if (!moved && !document.hidden && amb && !stage.classList.contains('sun-hello')) { if (midnight().getTime() !== day.start) { day = sunDay(midnight(), amb.lat, amb.lon); measure(); } place(minutesNow()); } }, 60000);
}
