// Study (/calm/), the things to play with: a ball cradle on the sill, paper balls for the basket, a shelf
// you can rearrange, a laptop to tap away on, and a chair. No scores. The to-do list and the books that open
// are in calm-study.ts; the sums are in study.ts and the drawing in Study.astro.
import type { Engine } from './calm-audio';
import { onDrag } from './calm-drag';
import { initSeat, phone } from './calm-seat';
import { BASKET, CRADLE, cradle, fly, pulled, ROWS, shelve, still, toss, type Ball, type Book, type Pt } from './study';

type Ctx = { room: HTMLElement; engine: () => Promise<Engine>; press: (el: Element, go: (ev?: Event) => void) => void };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export function initStudyPlay({ room, engine, press }: Ctx) {
  const scene = document.querySelector<SVGSVGElement>('.scene[data-room="study"]')!;
  const $ = <T extends SVGElement = SVGGElement>(q: string) => scene.querySelector<T>(q)!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const here = () => room.dataset.room === 'study' && !document.hidden;
  const play = async (fn: (e: Engine, t: number) => void) => { try { const e = await engine(); fn(e, e.ctx.currentTime + 0.01); } catch {} };

  // ---------- Ball cradle ----------
  const cr = $('[data-study="cradle"]'); const arms = [...cr.querySelectorAll<SVGGElement>('.st-ball')]; const pivot = (i: number) => CRADLE.x + (i - (CRADLE.balls - 1) / 2) * CRADLE.r * 2;
  const paintCradle = (theta: number, n: number) => cradle(theta, n).forEach((a, i) => arms[i].setAttribute('transform', `rotate(${((-a * 180) / Math.PI).toFixed(2)} ${pivot(i)} ${CRADLE.top})`));
  const clack = (amp: number) => play((e, t) => { e.tone(t, 2350, 0.07, 0.05 * amp + 0.004, e.master, 'sine', 0.001); e.tone(t, 3720, 0.04, 0.03 * amp, e.master, 'sine', 0.001); });
  let amp = 0, count = 1, swing = 0, beat = 0, swingRun = 0, pull = 0;
  const go = () => {
    const me = ++swingRun; let last = 0;
    const f = (t: number) => {
      if (me !== swingRun || !here()) { if (me === swingRun) paintCradle(0, 1); return; }
      swing += (last ? Math.min(60, t - last) : 0) / 620; last = t; // 0.62 s from one side to the other
      const b = Math.floor(swing + 0.5); if (b !== beat) { beat = b; clack(amp); amp *= calm.matches ? 0.6 : 0.955; }
      if (amp < 0.02) { paintCradle(0, 1); return; }
      paintCradle(Math.cos(swing * Math.PI) * amp * pull, count); requestAnimationFrame(f);
    }; requestAnimationFrame(f);
  };
  const letGo = (theta: number, n: number) => { pull = Math.sign(theta) || -1; amp = Math.abs(theta); count = n; swing = 0; beat = 0; go(); };
  let ballAt = 0; let theta = 0;
  onDrag(cr, {
    start: (p) => { swingRun++; ballAt = clamp(Math.round((p.x - pivot(0)) / (CRADLE.r * 2)), 0, CRADLE.balls - 1); theta = 0; },
    move: (p) => { theta = clamp(Math.atan2(p.x - pivot(ballAt), Math.max(12, p.y - CRADLE.top)), -1, 1); paintCradle(theta, pulled(ballAt, theta)); },
    end: () => letGo(theta, pulled(ballAt, theta)),
  });
  press(cr, () => { swingRun++; letGo(-0.75, 1 + Math.floor(Math.random() * 2)); });

  // ---------- Paper balls ----------
  const els = [...scene.querySelectorAll<SVGGElement>('.st-paper')]; const START: Pt[] = [{ x: 212, y: 478 }, { x: 262, y: 500 }, { x: 368, y: 486 }];
  const balls: Ball[] = START.map((s) => ({ ...s, y: s.y - 9, vx: 0, vy: 0, r: 9, floor: s.y, in: false })); const spin = balls.map((_, i) => i * 70);
  const paintBall = (i: number) => { const b = balls[i]; els[i].style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px)`; (els[i].firstElementChild as SVGElement).setAttribute('transform', `rotate(${spin[i].toFixed(0)})`); };
  const crackle = (vol: number, n = 5) => play((e, t) => { for (let i = 0; i < n; i++) e.burst(t + i * 0.022 + Math.random() * 0.015, 0.03, vol * rnd(0.4, 1), 'highpass', rnd(1800, 4200), 0.7, e.master, 0, 'white', 0.002); });
  const pat = (v: number) => play((e, t) => e.burst(t, 0.06, clamp(v, 0.1, 1) * 0.09, 'bandpass', rnd(500, 800), 1, e.master, 0));
  const drumIn = () => play((e, t) => { e.burst(t, 0.12, 0.13, 'lowpass', 420, 1, e.master, -0.2); e.burst(t + 0.05, 0.08, 0.05, 'bandpass', 1800, 0.8, e.master, -0.2); });
  let flying = 0; let heldBall = -1; let grip = { x: 0, y: 0 };
  // Balls in the basket sit in it one on another; the basket's front is drawn over them.
  const pack = () => { let k = 0; balls.forEach((b, i) => { if (!b.in) return; b.x = [304, 320, 312][k % 3]; b.y = [416, 415, 407][k % 3]; k++; paintBall(i); }); };
  const roll = () => {
    if (flying) return; let last = 0;
    const f = (t: number) => {
      flying = 0; let more = false; let dt = last ? Math.min(60, t - last) : 0; last = t; if (!here()) dt = 60;
      for (let s = here() ? 1 : 60; s > 0; s--) balls.forEach((b, i) => {
        if (i === heldBall || still(b)) return; more = true;
        for (let left = dt; left > 0 && !b.in; left -= 8) { const step = Math.min(8, left); const v = Math.abs(b.vy); const did = fly(b, step); spin[i] += b.vx * step * 6; if (!here()) continue; if (did === 'floor' || did === 'wall') pat(v); else if (did === 'rim') pat(0.3); else if (did === 'in') { drumIn(); pack(); } }
        if (!b.in) paintBall(i); else pack();
      });
      if (more) flying = requestAnimationFrame(f);
    }; flying = requestAnimationFrame(f);
  };
  const near = (p: Pt) => { let best = -1, far = 30; balls.forEach((b, i) => { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < far && !b.in) { far = d; best = i; } }); return best; };
  const throwIn = (i: number) => {
    const b = balls[i]; if (!b || b.in) return; crackle(0.05);
    if (calm.matches) { b.in = true; pack(); drumIn(); return; }
    Object.assign(b, toss(b, { x: (BASKET.left + BASKET.right) / 2, y: BASKET.top }, 760)); roll();
  };
  els.forEach((el, i) => {
    onDrag(el, {
      start: (p) => { heldBall = near(p); if (heldBall < 0) heldBall = i; const b = balls[heldBall]; b.in = false; b.vx = b.vy = 0; grip = { x: b.x - p.x, y: b.y - p.y }; crackle(0.05); },
      move: (p) => { const b = balls[heldBall]; if (!b) return; b.x = clamp(p.x + grip.x, 95, 865); b.y = clamp(p.y + grip.y, 62, 520); paintBall(heldBall); },
      end: (_, v) => { const b = balls[heldBall]; heldBall = -1; if (!b) return; b.vx = clamp(v.x, -1.6, 1.6); b.vy = clamp(v.y, -1.6, 1.2); b.floor = clamp(Math.max(b.y + b.r, START[i].y), 466, 526); roll(); },
    });
    press(el, () => throwIn(i)); paintBall(i);
  });
  // A tap on the basket tips the paper back out.
  const basket = $('[data-study="basket"]');
  press(basket, () => {
    if (!balls.some((b) => b.in)) { crackle(0.04, 3); return; }
    if (!calm.matches) basket.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }], 520); crackle(0.07, 9);
    balls.forEach((b, i) => { if (!b.in) return; b.in = false; b.floor = START[i].y; if (calm.matches) { b.x = START[i].x; b.y = START[i].y - b.r; paintBall(i); return; } b.x = clamp(b.x, 300, 324); b.y = 398; Object.assign(b, toss(b, { x: START[i].x, y: START[i].y - b.r }, rnd(560, 700))); }); roll();
  });

  // ---------- The shelf: drag a book somewhere else and the others make room ----------
  const shelf = $('.st-shelf'); const spines = [...shelf.querySelectorAll<SVGRectElement>('.st-book')];
  const books: Book[] = spines.map((s) => { const n = (k: string) => Number(s.getAttribute(k)); return { x: n('x'), w: n('width'), h: n('height'), row: ROWS.findIndex((r) => n('y') < r.base) }; });
  /* the book in your hand, drawn over the rest */ const ghost = $<SVGRectElement>('.st-ghost'); const carry = () => { ghost.setAttribute('x', at.x.toFixed(1)); ghost.setAttribute('y', at.y.toFixed(1)); };
  const KEY = 'pw-shelf-order';
  const paintBook = (i: number, ms = 220) => {
    const b = books[i], s = spines[i]; const y = ROWS[b.row].base - b.h; const dx = Number(s.getAttribute('x')) - b.x, dy = Number(s.getAttribute('y')) - y; s.setAttribute('x', b.x.toFixed(1)); s.setAttribute('y', y.toFixed(1));
    if (ms && !calm.matches && Math.hypot(dx, dy) > 0.5) s.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.3,.7,.3,1)' });
  };
  try { // the shelf stays as you left it, on this device only
    const kept = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(kept) && kept.length === books.length && kept.every((k) => Array.isArray(k) && ROWS[k[0]] && Number.isFinite(k[1]))) kept.forEach(([row, x], i) => { books[i].row = row; books[i].x = x; paintBook(i, 0); });
  } catch {}
  const knock = (v = 0.09) => play((e, t) => { e.burst(t, 0.05, v, 'bandpass', 420, 1.6, e.master, 0.45); e.burst(t + 0.01, 0.03, v * 0.5, 'bandpass', 1500, 1, e.master, 0.45); });
  let taken = -1; let at = { x: 0, y: 0 }; let off = { x: 0, y: 0 };
  onDrag(shelf, {
    start: (p) => {
      let far = 26; taken = -1; books.forEach((b, i) => { const base = ROWS[b.row].base; const d = Math.hypot(Math.max(0, b.x - p.x, p.x - b.x - b.w), Math.max(0, base - b.h - p.y, p.y - base)); if (d < far) { far = d; taken = i; } });
      const b = books[taken]; if (!b) return; at = { x: b.x, y: ROWS[b.row].base - b.h }; off = { x: at.x - p.x, y: at.y - p.y }; for (const k of ['width', 'height', 'fill']) ghost.setAttribute(k, spines[taken].getAttribute(k)!); carry(); ghost.classList.add('on'); spines[taken].classList.add('held'); play((e, t) => e.burst(t, 0.16, 0.05, 'bandpass', 1300, 0.7, e.master, 0.45, 'pink', 0.05));
    },
    move: (p) => { if (taken < 0) return; at = { x: clamp(p.x + off.x, 600, 920), y: clamp(p.y + off.y, 40, 380) }; carry(); },
    end: () => {
      const b = books[taken]; if (!b) return; ghost.classList.remove('on'); spines[taken].classList.remove('held'); spines[taken].setAttribute('x', at.x.toFixed(1)); spines[taken].setAttribute('y', at.y.toFixed(1)); const foot = at.y + b.h;
      const row = ROWS.map((r, i) => [Math.abs(r.base - foot), i]).sort((a, c) => a[0] - c[0])[0][1];
      const fits = shelve(books, taken, row, at.x); books.forEach((_, i) => paintBook(i)); setTimeout(() => knock(fits ? 0.1 : 0.06), calm.matches ? 0 : 170);
      try { localStorage.setItem(KEY, JSON.stringify(books.map((k) => [k.row, +k.x.toFixed(1)]))); } catch {} taken = -1;
    },
  });

  // ---------- Laptop: a tap types a line ----------
  const lines = [...scene.querySelectorAll<SVGGElement>('.st-code g')]; let typing = false;
  press($('[data-study="laptop"]'), async () => {
    if (typing) return; typing = true;
    const top = lines.shift()!; lines.push(top); const bits = [...top.querySelectorAll<SVGRectElement>('rect')]; let x = 456 + Math.floor(Math.random() * 3) * 6;
    bits.forEach((b) => { const w = rnd(8, 22); b.setAttribute('x', x.toFixed(1)); b.setAttribute('width', w.toFixed(1)); b.style.transform = calm.matches ? '' : 'scaleX(0)'; x += w + 3; });
    lines.forEach((l, i) => { l.style.transform = `translateY(${i * 8}px)`; });
    play((e, t) => { for (let i = 0; i < 9; i++) e.burst(t + i * 0.085 + Math.random() * 0.03, 0.022, rnd(0.03, 0.06), 'bandpass', rnd(1700, 2900), 1.4, e.master, 0); e.burst(t + 0.86, 0.04, 0.08, 'bandpass', 1100, 1.2, e.master, 0); });
    if (!calm.matches) for (const b of bits) await b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 270, easing: 'steps(5)', fill: 'forwards' }).finished.then((a) => { b.style.transform = ''; a.cancel(); }, () => {});
    typing = false;
  });

  // ---------- Chair ----------
  const { rise } = initSeat({
    room, id: 'study', scene, chair: $('[data-study="chair"]'), press,
    whole: () => (phone.matches ? [112, 0, 810, 540] : [0, 0, 960, 540]), near: () => (phone.matches ? [320, 92, 420, 280] : [292, 92, 478, 268.9]),
    onSit: () => play((e, t) => { e.burst(t, 0.18, 0.05, 'lowpass', 300, 1, e.master, 0, 'brown', 0.04); e.tone(t + 0.05, 180, 0.12, 0.012, e.master, 'triangle', 0.03); }),
  });
  return { leave() { swingRun++; amp = 0; paintCradle(0, 1); rise(0); } };
}
