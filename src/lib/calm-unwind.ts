// Unwind (/calm/): the end of the day. Toast a marshmallow, light the candles, tuck the cat in, do a jigsaw.
// Nothing keeps score and nothing can go wrong. The sums live in jigsaw.ts, the drawing in Unwind.astro.
import type { Engine, SoundId } from './calm-audio';
import { onDrag, type P } from './calm-drag';
import { browned, COLS, cut, fits, home, layout, outline, ROWS, scatter, toast, word } from './jigsaw';

type Ctx = {
  room: HTMLElement; engine: () => Promise<Engine>; chip: (text: string, ms?: number) => void; base: string;
  press: (el: Element, go: (ev?: Event) => void) => void; has: (id: SoundId) => boolean; sound: (id: SoundId, on: boolean) => Promise<void>;
  openSheet: (build: (c: HTMLElement) => void, wide?: boolean, close?: () => void) => void; closeSheet: () => void;
};
const NS = 'http://www.w3.org/2000/svg';
const make = (tag: string, attrs: Record<string, string | number> = {}) => { const e = document.createElementNS(NS, tag) as SVGElement; for (const k in attrs) e.setAttribute(k, String(attrs[k])); return e; };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function initUnwind(ctx: Ctx) {
  const { room, engine, chip, press } = ctx;
  const scene = document.querySelector<SVGSVGElement>('.scene[data-room="unwind"]')!;
  const $ = <T extends SVGElement = SVGGElement>(q: string) => scene.querySelector<T>(q)!;
  const thing = (name: string) => $(`[data-unwind="${name}"]`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const here = () => room.dataset.room === 'unwind';
  const play = async (fn: (e: Engine, t: number) => void) => { try { const e = await engine(); fn(e, e.ctx.currentTime + 0.01); } catch {} };
  const smoke = (x: number, y: number, dark = false) => {
    if (calm.matches) return;
    const s = make('path', { class: dark ? 'uw-smoke dark' : 'uw-smoke', d: `M${x} ${y}c-5-7 5-11 0-18s5-11 0-18` }); $('.uw-air').append(s);
    s.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 0.55, offset: 0.25 }, { opacity: 0, transform: 'translateY(-26px)' }], { duration: 1900, easing: 'ease-out' }).finished.then(() => s.remove(), () => s.remove());
  };

  // ---------- A marshmallow on a stick ----------
  const stick = thing('stick'); const mallow = $('.uw-mallow'); const REST: P = { x: 276, y: 384 }; const pos = { ...REST }; let done = 0; let held = false; let busy = false; let raf = 0; let last = 0; let hissAt = 0;
  const paintStick = () => { stick.style.transform = `translate(${pos.x.toFixed(1)}px,${pos.y.toFixed(1)}px)`; mallow.style.fill = `rgb(${browned(done).join()})`; };
  /** How near the embers: 0 at the mouth's top, 1 on the logs; below zero is out of the fire. */
  const heat = () => (pos.x > 92 && pos.x < 208 && pos.y > 352 && pos.y < 452 ? clamp((pos.y - 360) / 72, 0, 1) : -1);
  const cook = (t: number) => {
    const dt = Math.min(250, t - last); last = t; const h = heat();
    if (h >= 0 && ctx.has('fire')) {
      const was = done; done = toast(done, dt, h); paintStick();
      if (t - hissAt > 420) { hissAt = t + rnd(0, 300); play((e, n) => e.burst(n, 0.05, 0.02, 'bandpass', rnd(2600, 5200), 2, e.master, -0.4)); }
      if (was < 1.6 && done >= 1.6) { stick.classList.add('alight'); play((e, n) => e.burst(n, 0.5, 0.05, 'lowpass', 900, 0.8, e.master, -0.4, 'pink', 0.1)); }
    }
    raf = held && here() && !document.hidden ? requestAnimationFrame(cook) : 0;
  };
  const take = () => { held = true; stick.classList.add('held'); if (!ctx.has('fire')) ctx.sound('fire', true); if (!raf) { last = performance.now(); raf = requestAnimationFrame(cook); } };
  const glide = (to: P, ms: number) => { const from = { ...pos }; Object.assign(pos, to); return calm.matches ? (paintStick(), Promise.resolve()) : stick.animate([{ transform: `translate(${from.x}px,${from.y}px)` }, { transform: `translate(${to.x}px,${to.y}px)` }], { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.then(paintStick, () => {}); };
  const letGo = async () => {
    held = false; busy = true; stick.classList.remove('held');
    if (done < 0.2) { await glide(REST, 500); paintStick(); busy = false; return; }
    const was = done; if (was >= 1.6) { play((e, t) => e.burst(t, 0.22, 0.05, 'bandpass', 1300, 0.8, e.master, -0.2, 'pink', 0.03)); stick.classList.remove('alight'); smoke(pos.x, pos.y - 8, true); }
    // Eaten: it comes towards you, and there is always another one.
    await glide({ x: clamp(pos.x + 90, 240, 460), y: 500 }, 700); if (here()) chip(word(was), 2600);
    if (!calm.matches) await mallow.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 420, easing: 'ease-in' }).finished.catch(() => {});
    play((e, t) => { e.burst(t, 0.06, 0.04, 'lowpass', 900, 1.2, e.master, 0, 'pink'); e.burst(t + 0.22, 0.05, 0.03, 'lowpass', 800, 1.2, e.master, 0, 'pink'); });
    done = 0; await glide(REST, 600); paintStick(); if (!calm.matches) mallow.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'ease-out' }); busy = false;
  };
  let grip = { x: 0, y: 0 }; let dragging = false;
  onDrag(stick, {
    start: (p) => { if (busy) return; dragging = true; grip = { x: pos.x - p.x, y: pos.y - p.y }; take(); },
    move: (p) => { if (!dragging) return; pos.x = clamp(p.x + grip.x, 30, 900); pos.y = clamp(p.y + grip.y, 120, 510); paintStick(); },
    end: () => { if (!dragging) return; dragging = false; letGo(); },
  });
  press(stick, async () => {
    if (busy || held) return; busy = true; await glide({ x: 158, y: 412 }, 800); busy = false; take();
    const t0 = performance.now(); const until = () => { if (!here() || dragging) return; if (done >= 1 || performance.now() - t0 > 20000) letGo(); else setTimeout(until, 120); }; until();
  });

  // ---------- Candles: brush along them, or tap ----------
  const rack = thing('candles'); const candles = [...rack.querySelectorAll<SVGGElement>('.uw-candle')]; const XS = [164, 183, 202];
  const light = (i: number, on = !candles[i].classList.contains('lit')) => {
    candles[i].classList.toggle('lit', on); scene.style.setProperty('--candles', String(candles.filter((c) => c.classList.contains('lit')).length));
    rack.setAttribute('aria-label', candles.every((c) => c.classList.contains('lit')) ? 'Blow out the candles' : 'Light a candle');
    if (on) play((e, t) => { e.burst(t, 0.18, 0.035, 'bandpass', 3400, 0.8, e.master, -0.35, 'white', 0.02); e.burst(t + 0.12, 0.3, 0.015, 'lowpass', 700, 0.8, e.master, -0.35, 'pink', 0.05); });
    else { play((e, t) => e.burst(t, 0.22, 0.03, 'lowpass', 1100, 0.7, e.master, -0.35, 'pink', 0.05)); smoke(XS[i], 212); }
  };
  let bx = 0; onDrag(rack, { start: (p) => { bx = p.x; }, move: (p) => { XS.forEach((x, i) => { if ((bx < x) !== (p.x < x)) light(i); }); bx = p.x; } });
  press(rack, () => { const i = candles.findIndex((c) => !c.classList.contains('lit')); if (i < 0) candles.forEach((_, k) => setTimeout(() => light(k, false), k * 140)); else light(i, true); });

  // ---------- The blanket: pull it over the cat ----------
  const blanket = thing('blanket'); const cat = $('.uw-cat'); let over = 0; let run = 0; let purrIsMine = false; let tucked = false; let rustle = 0;
  // Two outlines with the same points: hung over the sofa, and tucked round the cat with its head out.
  const HUNG = [560, 290, 604, 291, 654, 293, 700, 296, 720, 408, 664, 409, 606, 409, 550, 410], TUCKED = [414, 336, 436, 302, 486, 300, 536, 322, 566, 404, 512, 408, 454, 408, 398, 404];
  const paintBlanket = () => {
    const p = HUNG.map((v, i) => v + (TUCKED[i] - v) * over + (i % 2 ? Math.sin(over * Math.PI) * (i < 8 ? -14 : 6) : 0)); const at = (i: number) => `${p[i * 2].toFixed(1)} ${p[i * 2 + 1].toFixed(1)}`; const mix = (a: number, b: number, k: number) => `${(p[a * 2] + (p[b * 2] - p[a * 2]) * k).toFixed(1)} ${(p[a * 2 + 1] + (p[b * 2 + 1] - p[a * 2 + 1]) * k).toFixed(1)}`;
    $('.uw-wool').setAttribute('d', `M${at(0)}C${at(1)} ${at(2)} ${at(3)}L${at(4)}C${at(5)} ${at(6)} ${at(7)}z`); $('.uw-blanket-hit').setAttribute('d', $('.uw-wool').getAttribute('d')!);
    scene.querySelectorAll('.uw-band').forEach((b, i) => { const k = i ? 0.8 : 0.29; b.setAttribute('d', `M${mix(0, 7, k)}C${mix(1, 6, k)} ${mix(2, 5, k)} ${mix(3, 4, k)}`); });
    let f = ''; const along = (a: number[], t: number) => { const u = 1 - t; return [0, 1].map((c) => u ** 3 * p[a[0] * 2 + c] + 3 * u * u * t * p[a[1] * 2 + c] + 3 * u * t * t * p[a[2] * 2 + c] + t ** 3 * p[a[3] * 2 + c]); };
    let ribs = ''; for (let k = 0; k <= 9; k++) { const t = k / 9; const [x, y] = along([7, 6, 5, 4], t); f += `M${x.toFixed(1)} ${(y - 1).toFixed(1)}l${k % 2 ? 1 : -1} 9`; if (k && k < 9) { const [a, b] = along([0, 1, 2, 3], t); ribs += `M${a.toFixed(1)} ${(b + 3).toFixed(1)}L${x.toFixed(1)} ${(y - 3).toFixed(1)}`; } }
    $('.uw-fringe').setAttribute('d', f); $('.uw-ribs').setAttribute('d', ribs);
  };
  const settle = (to: number) => {
    const id = ++run; const from = over; const t0 = performance.now(); const ms = calm.matches ? 0 : 700;
    const f = (t: number) => { if (id !== run) return; const k = ms ? clamp((t - t0) / ms, 0, 1) : 1; over = from + (to - from) * (1 - (1 - k) ** 3); paintBlanket(); if (k < 1) requestAnimationFrame(f); }; f(t0);
    if (tucked === !!to) return; tucked = !!to; blanket.setAttribute('aria-label', tucked ? 'Take the blanket off the cat' : 'Tuck the cat in');
    if (tucked) { if (!ctx.has('purr')) { purrIsMine = true; ctx.sound('purr', true); } cat.classList.add('snug'); }
    else { cat.classList.remove('snug'); if (purrIsMine) { purrIsMine = false; if (ctx.has('purr')) ctx.sound('purr', false); } }
  };
  const swish = () => { const n = performance.now(); if (n - rustle < 260) return; rustle = n; play((e, t) => e.burst(t, 0.28, 0.018, 'bandpass', rnd(900, 1500), 0.7, e.master, 0.1, 'pink', 0.09)); };
  onDrag(blanket, { start: () => { run++; swish(); }, move: (_p, d) => { over = clamp(over - d.x / 156, 0, 1); paintBlanket(); if (Math.abs(d.x) > 1) swish(); }, end: (_p, v) => settle(over - v.x * 0.5 > 0.5 ? 1 : 0) });
  press(blanket, () => { swish(); settle(tucked ? 0 : 1); });

  // ---------- The jigsaw ----------
  const PICTURES = ['autumn-golden', 'coast-summer-golden', 'boshonto-day', 'borsha-day']; let pic = -1;
  let game: { edges: ReturnType<typeof cut>; tall: boolean; at: P[]; placed: Set<number> } | null = null;
  const deal = (tall: boolean) => { pic = (pic + 1) % PICTURES.length; game = { edges: cut(), tall, at: scatter(layout(tall), tall), placed: new Set() }; };
  const click = () => play((e, t) => { e.burst(t, 0.03, 0.07, 'bandpass', 1500, 3, e.master, 0); e.tone(t, 210, 0.07, 0.035, e.master, 'sine', 0.002); });
  press(thing('jigsaw'), () => ctx.openSheet((card) => {
    const tall = innerWidth < innerHeight && innerWidth <= 600; card.classList.add('uw-table');
    if (!game || game.placed.size === COLS * ROWS) deal(tall);
    // Turning the phone between visits lays the loose pieces out again for the new shape.
    if (game!.tall !== tall) { const s = scatter(layout(tall), tall); game!.tall = tall; game!.at = game!.at.map((p, i) => (game!.placed.has(i) ? p : s[i])); }
    const b = layout(tall); const w = b.bw / COLS, h = b.bh / ROWS; const svg = make('svg', { viewBox: `0 0 ${b.w} ${b.h}`, class: 'uw-puzzle', role: 'group', 'aria-label': 'Jigsaw. Drag a piece to its place, or press Enter on one to put it in.' }) as SVGSVGElement;
    const bar = document.createElement('div'); bar.className = 'acts'; const button = (t: string, go: () => void, cls = '') => { const e = document.createElement('button'); e.type = 'button'; e.textContent = t; e.className = cls; e.onclick = go; bar.append(e); return e; };
    const lay = () => {
      const g = game!; svg.replaceChildren(); const defs = make('defs'), under = make('g'), loose = make('g'); svg.append(defs, make('rect', { class: 'tray', x: b.x - 6, y: b.y - 6, width: b.bw + 12, height: b.bh + 12, rx: 6 }), under, loose);
      const href = `${ctx.base}art/scene/${PICTURES[pic]}-1440.webp`; const iw = b.bh * 2, ox = (iw - b.bw) / 2; const paths = Array.from({ length: COLS * ROWS }, (_, i) => outline(w, h, g.edges(i % COLS, Math.floor(i / COLS))));
      paths.forEach((d) => under.append(make('path', { class: 'slot', d })));
      const put = (i: number, el: SVGElement) => { const q = home(b, i); g.placed.add(i); g.at[i] = q; el.setAttribute('transform', `translate(${q.x} ${q.y})`); el.classList.add('in'); el.removeAttribute('tabindex'); under.append(el); };
      [...paths.keys()].forEach((i) => {
        const q = home(b, i); (under.children[i] as SVGElement).setAttribute('transform', `translate(${q.x} ${q.y})`);
        const c = make('clipPath', { id: `jg${i}` }); c.append(make('path', { d: paths[i] })); defs.append(c);
        const el = make('g', { class: 'piece', role: 'button', tabindex: 0, 'aria-label': `Piece ${i + 1} of ${paths.length}` }); const pic1 = make('g', { 'clip-path': `url(#jg${i})` });
        pic1.append(make('image', { href, x: -(i % COLS) * w - ox, y: -Math.floor(i / COLS) * h, width: iw, height: b.bh, preserveAspectRatio: 'none' })); el.append(make('path', { class: 'shade', d: paths[i], transform: 'translate(2 4)' }), pic1, make('path', { class: 'rim', d: paths[i] }));
        if (g.placed.has(i)) { put(i, el); return; }
        const paint = () => el.setAttribute('transform', `translate(${g.at[i].x.toFixed(1)} ${g.at[i].y.toFixed(1)})`); paint(); loose.append(el);
        const seat = () => {
          put(i, el); click(); if (!calm.matches) el.animate([{ opacity: 0.75 }, { opacity: 1 }], 260);
          if (g.placed.size === paths.length) { svg.classList.add('whole'); again.hidden = false; play((e) => { e.chime(392, 0.04); setTimeout(() => e.chime(523.25, 0.04), 260); }); again.focus({ preventScroll: true }); }
        };
        onDrag(el, {
          start: () => { if (g.placed.has(i)) return; el.classList.add('up'); },
          move: (_p, d) => { if (g.placed.has(i)) return; g.at[i] = { x: clamp(g.at[i].x + d.x, -w * 0.3, b.w - w * 0.7), y: clamp(g.at[i].y + d.y, -h * 0.3, b.h - h * 0.7) }; paint(); },
          end: () => { if (g.placed.has(i)) return; el.classList.remove('up'); if (fits(g.at[i], q, b)) seat(); else play((e, t) => e.burst(t, 0.04, 0.03, 'lowpass', 700, 1.4, e.master, 0, 'pink')); },
        });
        // The piece you press comes to the top before the drag begins.
        el.addEventListener('pointerdown', () => { if (!g.placed.has(i) && loose.lastElementChild !== el) loose.append(el); }, true);
        el.addEventListener('keydown', (ev) => { const k = (ev as KeyboardEvent).key; if ((k !== 'Enter' && k !== ' ') || g.placed.has(i)) return; ev.preventDefault(); const next = (el.nextElementSibling || el.previousElementSibling) as SVGElement | null; seat(); next?.focus?.(); });
      });
      svg.classList.remove('whole'); again.hidden = true;
    };
    const again = button('Another picture', () => { deal(tall); lay(); }, 'main'); button('Leave it out', ctx.closeSheet); lay(); card.append(svg, bar);
  }, true));

  paintStick(); paintBlanket(); scene.style.setProperty('--candles', '0');
  return { leave() { held = false; dragging = false; stick.classList.remove('held', 'alight'); if (!busy) { done = 0; Object.assign(pos, REST); paintStick(); } } };
}
