// Sleep (/calm/): join the stars, draw the sheer curtains, wind the music box, stroke the cat, lie down.
// Everything here is slow and quiet. The sums live in sleep.ts, the drawing in Sleep.astro.
import type { Engine } from './calm-audio';
import { onDrag } from './calm-drag';
import { initSeat, phone } from './calm-seat';
import { beatMs, chain, FULL, sheer, starAt, starNote, STARS, TUNE, type Pt } from './sleep';

type Ctx = { room: HTMLElement; engine: () => Promise<Engine>; press: (el: Element, go: (ev?: Event) => void) => void; has: (id: string) => boolean; sound: (id: string, on: boolean) => void };
const NS = 'http://www.w3.org/2000/svg';
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function initSleep({ room, engine, press, has, sound }: Ctx) {
  const scene = document.querySelector<SVGSVGElement>('.scene[data-room="sleep"]')!;
  const $ = <T extends SVGElement = SVGGElement>(q: string) => scene.querySelector<T>(q)!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const here = () => room.dataset.room === 'sleep' && !document.hidden;
  const play = async (fn: (e: Engine, t: number) => void) => { try { const e = await engine(); fn(e, e.ctx.currentTime + 0.01); } catch {} };
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  // ---------- Stars ----------
  const sky = $('.sl-threads'); const starEls = [...scene.querySelectorAll<SVGPathElement>('.sl-star')]; let path: number[] = []; let figure: SVGPathElement | null = null;
  const draw = (to?: Pt) => figure?.setAttribute('d', path.map((i, k) => `${k ? 'L' : 'M'}${STARS[i].x} ${STARS[i].y}`).join('') + (to && path.length ? `L${to.x.toFixed(1)} ${to.y.toFixed(1)}` : ''));
  const begin = () => { figure = document.createElementNS(NS, 'path'); sky.append(figure); path = []; while (sky.children.length > 4) sky.firstElementChild!.remove(); };
  const join = (i: number) => {
    if (i < 0 || path[path.length - 1] === i) return; path.push(i); starEls[i].classList.add('lit');
    play((e, t) => { e.tone(t, starNote(i), 2.4, 0.022, e.master, 'sine', 0.02); e.tone(t, starNote(i) / 2, 1.8, 0.012, e.master, 'sine', 0.05); });
  };
  // The figure stays a while, then goes out by itself.
  const finish = () => {
    draw(); const f = figure, lit = [...path]; figure = null; path = []; if (!f) return; if (lit.length < 2) f.remove();
    setTimeout(() => { lit.forEach((i) => starEls[i].classList.remove('lit')); f.classList.add('gone'); setTimeout(() => f.remove(), 3200); }, lit.length < 2 ? 900 : 14000);
  };
  const trace = { start: (p: Pt) => { begin(); join(starAt(p)); draw(p); }, move: (p: Pt) => { join(starAt(p)); draw(p); }, end: finish };
  onDrag($('.sl-glasshit'), trace); onDrag($('[data-sleep="stars"]'), trace);
  let tracing = false;
  press($('[data-sleep="stars"]'), async (ev) => {
    if (tracing) return; tracing = true; const at = (ev?.target as Element | null)?.closest?.('.sl-starhit'); const from = at ? Number(at.getAttribute('data-i')) : Math.floor(Math.random() * STARS.length);
    begin(); for (const i of chain(from, 5)) { join(i); draw(); await wait(calm.matches ? 60 : 480); if (!here()) break; } finish(); tracing = false;
  });

  // ---------- Curtains ----------
  const cloth = [-1, 1].map((side) => ({ side: side as -1 | 1, el: $(`[data-sleep="curtain"][data-side="${side}"]`) })); let drawn = 0; let run = 0;
  const hang = () => { cloth.forEach(({ side, el }) => { const s = sheer(side, drawn); el.querySelector('.cloth')!.setAttribute('d', s.body); el.querySelector('.folds')!.setAttribute('d', s.folds); el.setAttribute('aria-label', drawn > 0.5 ? 'Open the curtains' : 'Draw the curtains'); }); scene.style.setProperty('--drawn', drawn.toFixed(3)); };
  const swish = (vol = 0.035) => play((e, t) => e.burst(t, 0.7, vol, 'bandpass', 1500, 0.6, e.master, 0.3, 'pink', 0.25));
  const pullTo = (to: number, ms = 1400) => { const me = ++run; const from = drawn, t0 = performance.now(); if (calm.matches) ms = 0; const f = (t: number) => { if (me !== run) return; const k = ms ? clamp((t - t0) / ms, 0, 1) : 1; drawn = from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2); hang(); if (k < 1) requestAnimationFrame(f); }; f(t0); };
  cloth.forEach(({ side, el }) => {
    let grab = 0, base = 0, rustled = 0;
    onDrag(el, { start: (p) => { run++; grab = p.x; base = drawn; rustled = drawn; swish(); }, move: (p) => { drawn = clamp(base + ((p.x - grab) * -side) / 92, 0, 1); hang(); if (Math.abs(drawn - rustled) > 0.35) { rustled = drawn; swish(0.025); } } });
    press(el, () => { swish(); pullTo(drawn > 0.5 ? 0 : 1); });
  });
  hang();

  // ---------- Music box ----------
  const box = $('.sl-box'), key = $('.sl-keyturn'); let spring = 0; let turned = 0; let clicks = 0; let playing = false; let winding = false;
  const paintKey = () => key.setAttribute('transform', `rotate(${turned.toFixed(1)} 772 350)`);
  const tine = (f: number, soft = 1) => play((e, t) => { e.tone(t, f, 2.2, 0.045 * soft, e.master, 'sine', 0.002); e.tone(t, f * 2.76, 0.35, 0.010 * soft, e.master, 'sine', 0.001); e.tone(t, f * 2, 0.9, 0.012 * soft, e.master, 'sine', 0.002); });
  const unwind = async () => {
    if (playing) return; playing = true; box.classList.add('open'); await wait(500); let i = 0;
    while (spring >= 1 && !winding && here() && !has('lofi')) {
      const n = TUNE[i % TUNE.length]; const ms = n.beats * beatMs(spring); tine(n.f, 0.7 + Math.min(0.3, spring / 40)); spring--; i++;
      const back = turned, t0 = performance.now(); while (performance.now() - t0 < ms && !winding && here()) { turned = back - 22 * Math.min(1, (performance.now() - t0) / ms); if (!calm.matches) paintKey(); await wait(40); }
    }
    if (!winding && spring < 1) spring = 0; playing = false; box.classList.remove('open'); if (winding || spring < 1 || !here() || has('lofi')) return; unwind();
  };
  // Any stroke on the key winds it: you don't have to draw a neat circle.
  onDrag(box, {
    start: () => { winding = true; clicks = 0; if (has('lofi')) sound('lofi', false); },
    move: (_, d) => { if (spring >= FULL) return; const by = Math.hypot(d.x, d.y); spring = Math.min(FULL, spring + by / 5); turned += by * 3; paintKey(); clicks += by; if (clicks > 11) { clicks = 0; play((e, t) => { e.burst(t, 0.018, 0.035, 'bandpass', 2300 + spring * 12, 3, e.master, 0.4); }); } },
    end: () => { winding = false; setTimeout(unwind, 80); },
  });

  // ---------- Cat ----------
  const cat = $('.sl-cat'); let far = 0;
  onDrag(cat, {
    start: () => { far = 0; if (!has('purr')) sound('purr', true); cat.classList.add('stroked'); },
    move: (_, d) => { far += Math.hypot(d.x, d.y); if (far < 34) return; far = 0; play((e, t) => e.burst(t, 0.32, 0.018, 'bandpass', 900, 0.6, e.master, 0, 'pink', 0.1)); if (!calm.matches && Math.random() < 0.4) $('.sl-ear').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(0)' }], 420); },
    end: () => cat.classList.remove('stroked'),
  });

  // ---------- Lying down ----------
  const { rise } = initSeat({
    room, id: 'sleep', scene, chair: $('[data-sleep="bed"]'), press,
    whole: () => (phone.matches ? [104, 0, 700, 540] : [0, 0, 960, 540]), near: () => (phone.matches ? [500, 22, 306, 236] : [440, 22, 420, 236.25]),
    onSit: () => play((e, t) => { e.burst(t, 0.6, 0.04, 'lowpass', 500, 0.8, e.master, -0.2, 'pink', 0.18); }),
  });
  return { leave() { winding = false; spring = 0; rise(0); } };
}
