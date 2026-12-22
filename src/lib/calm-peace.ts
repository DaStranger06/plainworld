// Peace (/calm/): rake the gravel, circle the singing bowl, pour the tea, stack the stones, shake the maple.
// Nothing keeps score and nothing can go wrong. The sums live in peace.ts, the drawing in Peace.astro.
import type { Engine } from './calm-audio';
import { onDrag, toScene } from './calm-drag';
import { phone } from './calm-seat';
import { around, GRAVEL, grooves, rest, RIM, settleAll, sing, STONES, turn, type Pt } from './peace';

type Ctx = { room: HTMLElement; engine: () => Promise<Engine>; press: (el: Element, go: (ev?: Event) => void) => void };
const NS = 'http://www.w3.org/2000/svg';
const make = (tag: string, attrs: Record<string, string | number> = {}) => { const e = document.createElementNS(NS, tag) as SVGElement; for (const k in attrs) e.setAttribute(k, String(attrs[k])); return e; };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function initPeace({ room, engine, press }: Ctx) {
  const scene = document.querySelector<SVGSVGElement>('.scene[data-room="peace"]')!;
  const $ = <T extends SVGElement = SVGGElement>(q: string) => scene.querySelector<T>(q)!;
  const thing = (name: string) => $(`[data-peace="${name}"]`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const here = () => room.dataset.room === 'peace';
  const play = async (fn: (e: Engine, t: number) => void) => { try { const e = await engine(); fn(e, e.ctx.currentTime + 0.01); } catch {} };
  // Phones see a taller crop, so there is more of the room to touch (the height is set in Peace.astro).
  const frame = () => scene.setAttribute('viewBox', phone.matches ? '130 0 740 540' : '0 0 960 540'); frame(); phone.addEventListener('change', frame);

  // ---------- Leaves ----------
  const leafHost = $('.pc-fallen'); type Leaf = Pt & { el: SVGElement; r: number }; let leaves: Leaf[] = [];
  const TINT = ['#c4582e', '#a8402e', '#d08a3a', '#b8542e'];
  const paintLeaf = (l: Leaf) => { l.el.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) rotate(${l.r.toFixed(0)}deg)`; };
  const shed = (n: number, at = rnd(590, 730)) => {
    for (let i = 0; i < n; i++) {
      const el = make('path', { d: 'M0 0c4-4 9-4 10 0-1 4-6 5-10 0z' }); el.style.fill = TINT[Math.floor(Math.random() * 4)]; leafHost.append(el);
      const x0 = clamp(at + rnd(-34, 34), 570, 750), y0 = rnd(190, 240); const l: Leaf = { el, x: clamp(x0 + rnd(-90, 30), 215, 745), y: rnd(GRAVEL.top + 6, GRAVEL.bottom - 4), r: rnd(0, 360) }; paintLeaf(l);
      const go = calm.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translate(${x0}px,${y0}px) rotate(0deg)`, opacity: 1 }, { transform: `translate(${(x0 * 2 + l.x) / 3 + 26}px,${(y0 * 2 + l.y) / 3}px) rotate(${l.r - 300}deg)` }, { transform: `translate(${(x0 + l.x * 2) / 3 - 22}px,${(y0 + l.y * 2) / 3}px) rotate(${l.r - 120}deg)` }, { transform: `translate(${l.x}px,${l.y}px) rotate(${l.r}deg)` }];
      el.animate(go, { duration: calm.matches ? 300 : rnd(2600, 4600), delay: rnd(0, 300), fill: 'backwards', easing: 'ease-in-out' }).finished.then(() => leaves.push(l), () => {});
    }
    while (leaves.length > 60) { const l = leaves.shift()!; l.el.animate([{ opacity: 1 }, { opacity: 0 }], 900).finished.then(() => l.el.remove(), () => l.el.remove()); }
  };
  const rustle = (vol = 0.04) => play((e, t) => { for (let i = 0; i < 5; i++) e.burst(t + i * 0.05 + Math.random() * 0.04, 0.12, vol * rnd(0.4, 1), 'bandpass', rnd(2600, 5200), 0.8, e.master, 0.25, 'pink', 0.03); });
  const maple = $('.pc-maple'); let shaken = 0;
  onDrag(maple, { start: (p) => { shaken = 0; shed(3, p.x); rustle(); }, move: (p, d) => { shaken += Math.hypot(d.x, d.y); if (shaken < 42) return; shaken = 0; shed(3, p.x); rustle(0.03); } });
  maple.addEventListener('click', () => { shed(5); rustle(); });

  // ---------- Raking the gravel ----------
  const lines = $('.pc-lines'); const rake = $('.pc-hand-rake'); let path: Pt[] = []; let set: SVGElement[][] = []; let scratch = 0;
  const gravel = thing('gravel'); const inBed = (p: Pt): Pt => ({ x: clamp(p.x, 206, 754), y: clamp(p.y, GRAVEL.top + 6, GRAVEL.bottom - 6) });
  const drawLines = () => { const g = set[set.length - 1]; grooves(path).forEach((d, i) => { g[i * 2].setAttribute('d', d); g[i * 2 + 1].setAttribute('d', d); }); };
  const holdRake = (p: Pt) => { const s = 0.6 + ((p.y - GRAVEL.top) / 83) * 0.4; rake.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${s.toFixed(2)})`); };
  const begin = (p: Pt) => {
    path = [p]; const g = make('g'); const got: SVGElement[] = []; for (let i = 0; i < 5; i++) { const a = make('path', { class: 'dip' }), b = make('path', { class: 'lit' }); g.append(a, b); got.push(a, b); }
    lines.append(g); set.push(got); if (set.length > 24) { set.shift(); const old = lines.firstElementChild!; old.animate([{ opacity: 1 }, { opacity: 0 }], 1200).finished.then(() => old.remove(), () => old.remove()); }
  };
  const drag = (to: Pt) => {
    const l = path[path.length - 1]; const d = Math.hypot(to.x - l.x, to.y - l.y); if (d < 5) return; path.push(to); if (path.length > 260) { begin(to); return; } drawLines();
    // Fallen leaves are pushed along in front of the rake.
    for (const f of leaves) if (Math.abs(f.x - to.x) < 17 && Math.abs(f.y - to.y) < 9) { const q = inBed({ x: f.x + (to.x - l.x) * 1.1, y: f.y + (to.y - l.y) * 1.1 }); f.x = q.x; f.y = q.y; f.r += 14; paintLeaf(f); }
    const n = performance.now(); if (n - scratch > 90) { scratch = n; play((e, t) => e.burst(t, 0.16, Math.min(0.035, 0.008 + d / 900), 'bandpass', rnd(2200, 3400), 0.7, e.master, (to.x - 480) / 600, 'pink', 0.04)); }
  };
  onDrag(gravel, { start: (p) => { const q = inBed(p); begin(q); rake.classList.add('out'); holdRake(q); }, move: (p) => { const q = inBed(p); holdRake(q); drag(q); }, end: () => rake.classList.remove('out') });
  let raking = false;
  press(gravel, async () => {
    if (raking) return; raking = true; const y = rnd(GRAVEL.top + 16, GRAVEL.bottom - 14); const from = rnd(0, 1) < 0.5; begin({ x: from ? 412 : 626, y }); rake.classList.add('out');
    for (let k = 1; k <= 34 && here(); k++) { const q = inBed({ x: from ? 412 + k * 6.3 : 626 - k * 6.3, y: y + Math.sin(k / 5) * 7 }); holdRake(q); drag(q); if (!calm.matches) await wait(26); }
    rake.classList.remove('out'); raking = false;
  });

  // ---------- The singing bowl: circle its rim ----------
  const bowl = $('.pc-bowl'); const mallet = $('.pc-mallet'); let level = 0; let speed = 0; let angle = 0; let circling = false; let raf = 0; let last = 0; let voice: { g: GainNode; stop: () => void } | null = null; let asking = false;
  const giveVoice = async () => {
    if (voice || asking) return; asking = true;
    try {
      const e = await engine(); const g = e.gain(0); g.connect(e.master); g.connect(e.verbIn); const os = [[196, 0.6], [196.9, 0.5], [531, 0.2], [533.4, 0.16], [1009, 0.035]].map(([f, a]) => { const o = e.ctx.createOscillator(); const q = e.gain(a); o.frequency.value = f; o.connect(q).connect(g); o.start(); return o; });
      voice = { g, stop: () => { os.forEach((o) => { try { o.stop(e.ctx.currentTime + 0.3); } catch {} }); setTimeout(() => g.disconnect(), 500); } };
    } catch {} asking = false;
  };
  const putMallet = () => mallet.setAttribute('transform', `translate(${(RIM.x + Math.cos(angle) * RIM.rx).toFixed(1)} ${(RIM.y + Math.sin(angle) * 7).toFixed(1)})`);
  const hum = (t: number) => {
    const dt = Math.min(120, t - last); last = t; level = sing(level, circling ? speed : 0, dt); speed *= Math.exp(-dt / 220);
    if (voice) voice.g.gain.setTargetAtTime(level * 0.09, voice.g.context.currentTime, 0.08); bowl.style.setProperty('--sing', level.toFixed(3));
    if (circling || (level > 0.004 && here() && !document.hidden)) raf = requestAnimationFrame(hum); else { raf = 0; level = 0; bowl.style.setProperty('--sing', '0'); voice?.stop(); voice = null; }
  };
  const start = () => { circling = true; bowl.classList.add('held'); giveVoice(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(hum); } };
  let moved = 0;
  onDrag(bowl, {
    start: (p) => { angle = around(p); moved = performance.now(); putMallet(); start(); },
    move: (p) => { const a = around(p); const d = Math.abs(turn(angle, a)); const n = performance.now(); const dt = Math.max(8, n - moved); moved = n; angle = a; speed += (Math.min(9, (d / dt) * 1000) - speed) * Math.min(1, dt / 160); putMallet(); },
    end: () => { circling = false; bowl.classList.remove('held'); },
  });
  let keyT = 0;
  bowl.addEventListener('keydown', (ev) => { const k = (ev as KeyboardEvent).key; if (k !== 'ArrowLeft' && k !== 'ArrowRight') return; ev.preventDefault(); ev.stopPropagation(); /* or the page would change room */ angle += k === 'ArrowRight' ? 0.5 : -0.5; speed = 4; putMallet(); if (!circling) start(); clearTimeout(keyT); keyT = window.setTimeout(() => { circling = false; bowl.classList.remove('held'); }, 600); });

  // ---------- Tea ----------
  const pot = thing('pot'), cup = thing('cup'); const POT: Pt = { x: 392, y: 438 }, CUP: Pt = { x: 484, y: 438 }; const at = { ...POT }; let tilt = 0; let full = 0; let pouring = false; let held = false; let teaRaf = 0; let teaLast = 0; let gurgle = 0; let busy = false;
  const stream = $<SVGPathElement>('.pc-stream');
  const paintPot = () => { $('.pc-pot-b').style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`; };
  const paintCup = () => { scene.style.setProperty('--full', full.toFixed(3)); cup.setAttribute('aria-label', full > 0.05 ? 'Drink the tea' : 'Empty cup: pour some tea'); };
  const over = () => Math.abs(at.x + 52 - CUP.x) < 34 && at.y < CUP.y - 16;
  const teaTick = (t: number) => {
    const dt = Math.min(120, t - teaLast); teaLast = t; const want = held && over() && full < 1 ? 32 : 0; tilt += (want - tilt) * (1 - Math.exp(-dt / 130)); pouring = tilt > 24 && full < 1; paintPot();
    stream.style.opacity = pouring ? '1' : '0';
    if (pouring) {
      const r = (tilt * Math.PI) / 180; const sx = at.x + 40 * Math.cos(r) + 14 * Math.sin(r), sy = at.y + 40 * Math.sin(r) - 14 * Math.cos(r); stream.setAttribute('d', `M${sx.toFixed(1)} ${sy.toFixed(1)}Q${(sx + 4).toFixed(1)} ${(sy + 6).toFixed(1)} ${CUP.x} ${CUP.y - 6 - full * 9}`);
      full = Math.min(1, full + dt / 2600); paintCup(); if (t > gurgle) { gurgle = t + 95; play((e, n) => { const o = e.tone(n, 420 + full * 520 + rnd(-40, 40), 0.09, 0.012, e.master, 'sine', 0.01); o.frequency.exponentialRampToValueAtTime(620 + full * 620, n + 0.08); e.burst(n, 0.12, 0.012, 'bandpass', 1900, 1, e.master, 0, 'pink', 0.02); }); }
    }
    teaRaf = held || tilt > 0.3 ? requestAnimationFrame(teaTick) : 0; if (!teaRaf) { tilt = 0; stream.style.opacity = '0'; paintPot(); }
  };
  const lift = () => { held = true; if (!teaRaf) { teaLast = performance.now(); teaRaf = requestAnimationFrame(teaTick); } };
  const move = (to: Pt, ms: number) => new Promise<void>((ok) => { const from = { ...at }; const t0 = performance.now(); if (calm.matches) ms = 0; const f = (t: number) => { const k = ms ? clamp((t - t0) / ms, 0, 1) : 1; const q = k * k * (3 - 2 * k); at.x = from.x + (to.x - from.x) * q; at.y = from.y + (to.y - from.y) * q; paintPot(); if (k < 1) requestAnimationFrame(f); else ok(); }; f(t0); });
  const down = async () => { held = false; busy = true; await move(POT, 420); play((e, t) => e.burst(t, 0.06, 0.05, 'bandpass', 700, 2.4, e.master, 0)); busy = false; };
  let grip = { x: 0, y: 0 }; let mine = false;
  onDrag(pot, { start: (p) => { if (busy) return; mine = true; grip = { x: at.x - p.x, y: at.y - p.y }; lift(); }, move: (p) => { if (!mine) return; at.x = clamp(p.x + grip.x, 170, 830); at.y = clamp(p.y + grip.y, 120, POT.y); }, end: () => { if (mine) { mine = false; down(); } } });
  const pour = async () => { if (busy || held) return; busy = true; if (full >= 1) { await sip(); } await move({ x: CUP.x - 52, y: CUP.y - 34 }, 500); lift(); const t0 = performance.now(); while (full < 1 && here() && performance.now() - t0 < 6000) await wait(80); await wait(150); await down(); };
  const sip = async () => {
    const go = async (f: Keyframe[], ms: number) => { if (!calm.matches) await $('.pc-cup-b').animate(f, { duration: ms, fill: 'both', easing: 'cubic-bezier(.45,0,.25,1)' }).finished.catch(() => {}); };
    const up = { transform: 'translate(10px,96px) scale(1.7)' }; await go([{ transform: 'none' }, up], 700); play((e, t) => { e.burst(t, 0.32, 0.028, 'bandpass', 2500, 1.6, e.master, 0, 'pink', 0.12); e.tone(t + 0.5, 170, 0.12, 0.03, e.master, 'sine', 0.02); });
    full = full < 0.4 ? 0 : full - 0.34; paintCup(); await wait(calm.matches ? 0 : 600); await go([up, { transform: 'none' }], 700); $('.pc-cup-b').getAnimations().forEach((a) => a.cancel());
  };
  press(pot, pour); press(cup, async () => { if (busy || held) return; if (full < 0.05) { pour(); return; } busy = true; await sip(); busy = false; });

  // ---------- Stones ----------
  let stones = STONES.map((s) => ({ ...s })); const els = [...scene.querySelectorAll<SVGGElement>('.pc-stone')];
  const knock = (size: number) => play((e, t) => { e.burst(t, 0.035, 0.07, 'bandpass', 2600 - size * 38, 4, e.master, 0.4); e.tone(t, 640 - size * 9, 0.05, 0.03, e.master, 'sine', 0.002); });
  const place = (i: number, to: Pt, ms = 260) => {
    const s = stones[i]; const from = { x: s.x, y: s.y }; s.x = to.x; s.y = to.y; els[i].style.transform = `translate(${to.x.toFixed(1)}px,${to.y.toFixed(1)}px)`; const far = Math.hypot(to.x - from.x, to.y - from.y); if (far < 0.5) return Promise.resolve();
    if (calm.matches) return Promise.resolve(); return els[i].animate([{ transform: `translate(${from.x}px,${from.y}px)` }, { transform: `translate(${to.x}px,${to.y}px)` }], { duration: Math.min(480, ms + far * 1.2), easing: 'cubic-bezier(.5,0,.9,.6)' }).finished.then(() => {}, () => {});
  };
  const drop = async (i: number) => { const r = rest(stones[i], stones.filter((_, j) => j !== i)); await place(i, r, r.rolled ? 380 : 160); knock(stones[i].w); if (r.rolled) setTimeout(() => knock(stones[i].w * 0.7), 110); };
  const free = (i: number) => { settleAll(stones, i).forEach((p, j) => { if (j !== i && Math.hypot(p.x - stones[j].x, p.y - stones[j].y) > 0.5) place(j, p, 200).then(() => knock(stones[j].w)); }); };
  // The whole board catches the finger and hands over the nearest stone: the small ones are only a few
  // pixels tall on a phone.
  const nearest = (p: Pt) => { let best = -1, far = 34; stones.forEach((s, i) => { const d = Math.hypot(Math.max(0, Math.abs(p.x - s.x) - s.w), Math.max(0, s.y - s.h - p.y, p.y - s.y)); if (d < far) { far = d; best = i; } }); return best; };
  // A tap sets it on top of the biggest stone's pile.
  const stack = async (i: number) => {
    const el = els[i]; if (!el || el.classList.contains('up')) return;
    free(i); const pile = stones[i === 0 ? 1 : 0].x; el.classList.add('up'); const top = Math.min(...stones.filter((s, j) => j !== i && Math.abs(s.x - pile) < 30).map((s) => s.y - s.h));
    await place(i, { x: pile, y: top - 26 }, 420); el.classList.remove('up'); drop(i);
  };
  const board = $<SVGGElement>('.pc-stones'); let lifted = -1; let hold = { x: 0, y: 0 };
  onDrag(board, {
    start: (p) => { lifted = nearest(p); const s = stones[lifted]; if (!s) return; hold = { x: s.x - p.x, y: s.y - p.y }; free(lifted); els[lifted].classList.add('up'); },
    move: (p) => { const s = stones[lifted]; if (!s) return; s.x = clamp(p.x + hold.x, 150, 850); s.y = clamp(p.y + hold.y, 60, 520); els[lifted].style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`; },
    end: () => { if (lifted < 0) return; els[lifted].classList.remove('up'); drop(lifted); lifted = -1; },
  });
  board.addEventListener('click', (ev) => { if (!(ev.target as Element).closest('.pc-stone')) stack(nearest(toScene(scene, ev.clientX, ev.clientY))); });
  els.forEach((el, i) => { press(el, () => stack(i)); el.style.transform = `translate(${stones[i].x}px,${stones[i].y}px)`; });

  paintPot(); paintCup();
  return { leave() { circling = false; held = false; voice?.stop(); voice = null; level = 0; } };
}
