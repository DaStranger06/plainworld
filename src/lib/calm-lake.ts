// Lakeside (/calm/): a lake that answers you. Drag the sun down and night falls, stir the water, flick a
// stone, push the boat out on its rope, feed the ducks, watch the kingfisher dive, or sit down and look.
// Nothing keeps score and nothing can go wrong. The sums live in lake.ts, the drawing in Lake.astro.
import type { Engine, SoundId } from './calm-audio';
import { boatStep, depth, lightFor, ropePath, skyline, throwStone, WATERLINE, type Boat, type Pt } from './lake';
import { onDrag, toScene } from './calm-drag';

type Ctx = {
  room: HTMLElement; engine: () => Promise<Engine>; chip: (text: string, ms?: number) => void;
  press: (el: Element, go: (ev?: Event) => void) => void; setPhase: (ph: string, lamp?: boolean) => void;
  has: (id: SoundId) => boolean; sound: (id: SoundId, on: boolean) => Promise<void>; breathe: () => void;
};
type Duck = Pt & { el: SVGGElement; dir: number; to: Pt; pose: 'swim' | 'dab' | 'sleep'; until: number };

const NS = 'http://www.w3.org/2000/svg';
const make = (tag: string, attrs: Record<string, string | number>) => { const e = document.createElementNS(NS, tag) as SVGElement; for (const k in attrs) e.setAttribute(k, String(attrs[k])); return e; };
const $ = <T extends Element = SVGGElement>(q: string) => document.querySelector<T>(q)!;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function initLake(ctx: Ctx) {
  const { room, engine, chip, press } = ctx;
  const scene = $<SVGSVGElement>('.scene[data-room="calm"]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // Phones see a taller crop of the lake (the frame is set in Lake.astro).
  const phone = matchMedia('(max-width: 600px) and (orientation: portrait)');
  const here = () => room.dataset.room === 'calm';
  const thing = (name: string) => scene.querySelector<SVGGElement>(`[data-lake="${name}"]`)!;
  /** Sound for something at x: a quiet no-op if the browser has no audio. */
  const play = async (fn: (e: Engine, t: number, pan: number) => void, x = 480) => { try { const e = await engine(); fn(e, e.ctx.currentTime + 0.01, (x - 480) / 600); } catch {} };

  // ---------- Water ----------
  const rings = $('#lk-rings'); const air = $('#lk-air');
  const ring = (x: number, y: number, size = 1, alpha = 0.7, ms = 2200) => {
    if (y < WATERLINE + 3 || rings.childElementCount > 90) return;
    const s = Math.max(0.42, depth(y)) * size; const r = make('ellipse', { cx: x, cy: y, rx: 34 * s, ry: 8 * s, 'stroke-width': Math.max(1.1, 2.4 * s) });
    r.style.transformBox = 'fill-box'; r.style.transformOrigin = '50% 50%'; rings.append(r);
    const f = calm.matches ? [{ opacity: alpha }, { opacity: 0 }] : [{ transform: 'scale(.15)', opacity: alpha }, { transform: 'scale(.66)', opacity: alpha * 0.8, offset: 0.4 }, { transform: 'scale(1)', opacity: 0 }];
    r.animate(f, { duration: ms, easing: 'cubic-bezier(.2,.6,.4,1)' }).finished.then(() => r.remove(), () => r.remove());
  };
  const splash = (x: number, y: number, size = 1) => { [0, 160, 340].forEach((d, i) => setTimeout(() => ring(x, y, size * (1 + i * 0.5), 0.8 - i * 0.2, 2200 + i * 500), d)); rock(x, y, size); };
  const plop = (x: number, vol = 1) => play((e, t, pan) => { const o = e.tone(t, 260, 0.22, 0.05 * vol, e.master, 'sine', 0.003); o.frequency.exponentialRampToValueAtTime(620, t + 0.16); e.burst(t, 0.3, 0.05 * vol, 'bandpass', 900, 1.1, e.master, pan, 'pink'); }, x);
  // Anything afloat nearby rocks when something lands close to it.
  const rock = (x: number, y: number, size: number) => {
    if (calm.matches) return;
    const near = (p: Pt, reach: number) => Math.hypot(p.x - x, (p.y - y) * 2) < reach;
    if (near(boat, 130)) { boat.vx += Math.sign(boat.x - x || 1) * 14 * size; boatIn.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(1.5deg)' }, { transform: 'rotate(0)' }], { duration: 2200, easing: 'ease-in-out' }); }
    for (const d of ducks) if (d.pose !== 'sleep' && near(d, 70)) d.to = spot(d.x + Math.sign(d.x - x || 1) * 90, d.y + rnd(-20, 20));
  };
  // Draw on the lake with a finger: rings open along the line you drew.
  const water = thing('water'); let lastRing = { x: 0, y: 0 }; let lastSwish = 0;
  onDrag(water, {
    start: (p) => { lastRing = p; ring(p.x, p.y, 0.7); },
    move: (p) => {
      const far = Math.hypot(p.x - lastRing.x, p.y - lastRing.y); if (far < 9 + 9 * depth(p.y)) return;
      lastRing = p; ring(p.x, p.y, 0.8, 0.8, 2600);
      const now = performance.now(); if (now - lastSwish < 80) return; lastSwish = now;
      play((e, t, pan) => e.burst(t, 0.22, Math.min(0.05, 0.012 + far / 1400), 'bandpass', rnd(500, 1100), 1.4, e.master, pan, 'pink', 0.05), p.x);
    },
  });

  // ---------- Stones: pick one up and flick it, or tap the water ----------
  const pile = thing('stones');
  const toss = (from: Pt, v: Pt, target?: Pt) => {
    let hits = throwStone(from, v);
    if (target) { const dx = target.x - hits[0].x, dy = target.y - hits[0].y; hits = hits.map((h) => ({ ...h, x: h.x + dx, y: clamp(h.y + dy, WATERLINE + 8, 520) })).filter((h) => h.x > 0 && h.x < 960); }
    const end = hits[hits.length - 1].t; const stone = make('ellipse', { class: 'st', rx: 9, ry: 4 }); air.append(stone);
    const frames: Keyframe[] = [{ transform: `translate(${from.x}px,${from.y}px)`, offset: 0, easing: 'ease-out' }]; let a = { ...from, t: 0, s: 1 };
    for (const h of hits) {
      frames.push({ transform: `translate(${(a.x + h.x) / 2}px,${(a.y + h.y) / 2 - (h.t - a.t) * 0.1}px) scale(${(a.s + h.s) / 2})`, offset: (a.t + h.t) / 2 / end, easing: 'ease-in' }, { transform: `translate(${h.x}px,${h.y}px) scale(${h.s})`, offset: h.t / end, easing: 'ease-out' });
      a = h;
    }
    stone.animate(frames, { duration: end, fill: 'forwards' }).finished.then(() => stone.remove(), () => stone.remove());
    hits.forEach((h, i) => setTimeout(() => {
      const last = i === hits.length - 1; last ? splash(h.x, h.y, 1.3) : ring(h.x, h.y, 0.9);
      if (last) plop(h.x); else play((e, t, pan) => { e.tone(t, 680 + i * 55, 0.08, 0.025, e.master, 'sine', 0.002); e.burst(t, 0.08, 0.025, 'bandpass', 2400, 1.2, e.master, pan, 'pink'); }, h.x);
    }, h.t));
    setTimeout(() => { if (here()) chip(hits.length === 1 ? 'Plop' : `${hits.length} skips`, 2600); }, end + 200);
  };
  press(water, (ev) => {
    const me = ev as MouseEvent | undefined;
    const to = me?.clientX ? toScene(scene, me.clientX, me.clientY) : { x: rnd(140, 380), y: rnd(330, 380) };
    toss({ x: 470, y: 520 }, { x: (to.x - 470) / 400, y: -rnd(0.7, 1.7) }, { x: to.x, y: Math.max(WATERLINE + 10, to.y) });
  });
  press(pile, () => toss({ x: 455, y: 500 }, { x: rnd(-1.4, -0.5), y: -rnd(0.8, 1.6) }));
  let inHand: SVGElement | null = null;
  onDrag(pile, {
    start: () => { inHand = make('ellipse', { class: 'st', rx: 11, ry: 5 }); air.append(inHand); play((e, t) => e.burst(t, 0.03, 0.05, 'bandpass', 1900, 3, e.master, -0.1)); },
    move: (p) => inHand?.setAttribute('transform', `translate(${p.x} ${p.y})`),
    end: (p, v) => {
      inHand?.remove(); inHand = null; const speed = Math.hypot(v.x, v.y);
      const onJetty = p.y > 386 && p.x > 374 - Math.max(0, p.y - 405) * 0.9 && p.x < 566 + Math.max(0, p.y - 405) * 0.35;
      if (speed > 0.25 && v.y < 0.3) toss(p, v);
      else if (!onJetty && p.y > WATERLINE + 6) { splash(p.x, p.y, 1.2); plop(p.x); }
    },
  });

  // ---------- Sun and moon ----------
  const ridge = skyline(); const ridgeAt = (x: number) => ridge[clamp(Math.round(x / 8), 0, 120)].y;
  const sun = $('#lk-sun'); const path = $('#lk-path');
  const orb = { x: 800, y: 62, moon: false }; let light = { night: -1, warm: 0 }; let orbRun = 0;
  const paintOrb = () => {
    sun.setAttribute('transform', `translate(${orb.x.toFixed(1)} ${orb.y.toFixed(1)})`); sun.classList.toggle('moon', orb.moon);
    const up = ridgeAt(orb.x) - orb.y; light = lightFor(up, orb.moon);
    path.setAttribute('transform', `translate(${orb.x.toFixed(1)} 0)`); path.style.opacity = String(clamp((up + 12) / 30, 0, 1));
    paintLight();
  };
  // Live things also darken a little in the evening, so nothing pale shines out of a sunset.
  const paintLight = () => { const st = scene.style; st.setProperty('--n', light.night.toFixed(3)); st.setProperty('--np', `${(Math.min(1, light.night + light.warm * 0.3) * 100).toFixed(1)}%`); st.setProperty('--w', light.warm.toFixed(3)); };
  const phaseNow = () => (light.night > 0.5 ? 'night' : light.warm > 0.35 ? 'dusk' : 'day');
  const settlePhase = () => {
    const ph = phaseNow(); if (!here() || room.dataset.phase === ph) return; const wasNight = room.dataset.phase === 'night';
    ctx.setPhase(ph); sun.setAttribute('aria-label', `${orb.moon ? 'Moon' : 'Sun'}: drag it down to bring on the ${orb.moon ? 'morning' : 'night'}, tap to breathe`);
    if ((ph === 'night') === wasNight) return;
    bedtime(ph === 'night');
    // Birdsong gives way to crickets after dark, and back again in the morning.
    const [off, on]: SoundId[] = ph === 'night' ? ['birds', 'night'] : ['night', 'birds'];
    if (ctx.has(off)) { ctx.sound(off, false); ctx.sound(on, true); }
  };
  const glide = (to: Pt, ms: number, then?: () => void) => {
    const id = ++orbRun; const from = { x: orb.x, y: orb.y }; const t0 = performance.now(); const dur = calm.matches ? 0 : ms;
    const f = (t: number) => {
      if (id !== orbRun) return; const k = dur ? clamp((t - t0) / dur, 0, 1) : 1; const q = k * k * (3 - 2 * k);
      orb.x = from.x + (to.x - from.x) * q; orb.y = from.y + (to.y - from.y) * q; paintOrb(); settlePhase();
      if (k < 1) requestAnimationFrame(f); else then?.();
    }; f(t0);
  };
  // Once it has gone behind the mountains the other one comes up, on the far side.
  const turn = () => {
    const x = orb.x; glide({ x, y: ridgeAt(x) + 120 }, 1300, () => {
      // Swap in one step: same light just before and just after, so nothing jumps.
      const l = light; orb.moon = !orb.moon; orb.x = clamp(960 - x, 130, 830); orb.y = ridgeAt(orb.x) + 120;
      const to = lightFor(-120, orb.moon); const t0 = performance.now(); const id = ++orbRun; const dur = calm.matches ? 0 : 900;
      const mix = (t: number) => {
        if (id !== orbRun) return; const k = dur ? clamp((t - t0) / dur, 0, 1) : 1; paintOrb();
        light = { night: l.night + (to.night - l.night) * k, warm: l.warm + (to.warm - l.warm) * k };
        paintLight();
        if (k < 1) requestAnimationFrame(mix); else glide({ x: orb.x, y: Math.max(52, ridgeAt(orb.x) - 66) }, 2600);
      }; mix(t0);
    });
  };
  let grab = { x: 0, y: 0 };
  onDrag(sun, {
    start: (p) => { orbRun++; grab = { x: orb.x - p.x, y: orb.y - p.y }; sun.classList.add('held'); },
    move: (p) => { orb.x = clamp(p.x + grab.x, 40, 920); orb.y = clamp(p.y + grab.y, 30, ridgeAt(orb.x) + 60); paintOrb(); settlePhase(); },
    end: () => { sun.classList.remove('held'); if (orb.y > ridgeAt(orb.x) - 2) turn(); },
  });
  press(sun, () => ctx.breathe());
  sun.addEventListener('keydown', (ev) => {
    const k = (ev as KeyboardEvent).key; if (k !== 'ArrowDown' && k !== 'ArrowUp') return; ev.preventDefault(); orbRun++;
    orb.y = Math.max(30, orb.y + (k === 'ArrowDown' ? 14 : -14)); if (orb.y > ridgeAt(orb.x) - 2) turn(); else { paintOrb(); settlePhase(); }
  });
  // A shooting star, and its thin reflection on the water.
  const sky = $('#lk-star');
  press(thing('star'), (ev) => {
    const me = ev as MouseEvent | undefined; const p = me?.clientX ? toScene(scene, me.clientX, me.clientY) : { x: rnd(200, 700), y: rnd(30, 90) };
    const dir = p.x > 480 ? -1 : 1;
    const streak = (host: Element, y0: number, drop: number, alpha: number) => {
      const l = make('path', { class: 'lk-star', d: `M${p.x} ${y0}l${dir * 190} ${drop}`, pathLength: 1, 'stroke-dasharray': '.3 2' }); host.append(l);
      const f = calm.matches ? [{ opacity: alpha, strokeDashoffset: -0.4 }, { opacity: 0, strokeDashoffset: -0.4 }] : [{ strokeDashoffset: 0.3, opacity: alpha }, { opacity: alpha, offset: 0.6 }, { strokeDashoffset: -1, opacity: 0 }];
      l.animate(f, { duration: 1100, easing: 'cubic-bezier(.3,.1,.5,1)' }).finished.then(() => l.remove(), () => l.remove());
    };
    streak(sky, p.y - 20, 62, 0.95); streak(rings, WATERLINE + (WATERLINE - p.y) * 0.5, -26, 0.25);
    play((e, t) => { e.tone(t, 1568, 1.1, 0.012, e.master, 'sine', 0.05); e.tone(t + 0.12, 2093, 1.3, 0.009, e.master, 'sine', 0.05); });
  });

  // ---------- The boat ----------
  const boatEl = $('#lk-boat'); const boatIn = boatEl.querySelector<SVGGElement>('.lk-boat-b')!; const rope = $<SVGPathElement>('#lk-rope');
  const home = { x: 716, y: 452 }; let boat: Boat = { ...home, vx: 0, vy: 0 }; let hold: Pt | null = null; let grip = { x: 0, y: 0 }; let wakeAt = 0;
  const paintBoat = () => {
    const s = depth(boat.y) / 0.94; boatEl.setAttribute('transform', `translate(${boat.x.toFixed(2)} ${boat.y.toFixed(2)}) scale(${s.toFixed(3)})`);
    rope.setAttribute('d', ropePath({ x: boat.x - 66 * s, y: boat.y - 19 * s }));
  };
  onDrag(boatEl, {
    start: (p) => { grip = { x: boat.x - p.x, y: boat.y - p.y }; hold = { x: boat.x, y: boat.y }; play((e, t) => e.burst(t, 0.5, 0.05, 'lowpass', 500, 0.8, e.master, 0.3, 'pink', 0.15)); },
    move: (p) => { hold = { x: Math.min(p.x + grip.x, phone.matches ? 785 : 850), y: p.y + grip.y }; },
    end: () => { hold = null; boat.vx = clamp(boat.vx, -160, 160); boat.vy = clamp(boat.vy, -90, 90); },
  });
  press(boatEl, () => { if (!calm.matches) { boat.vx += 62; boat.vy -= 26; } });

  // ---------- Ducks ----------
  // Clear of the reeds, which stand further in on phones.
  const west = () => (phone.matches ? 222 : 140);
  const spot = (x = rnd(west(), 335), y = rnd(330, 440)): Pt => ({ x: clamp(x, west(), 345), y: clamp(y, 322, 452) });
  const ducks: Duck[] = [...scene.querySelectorAll<SVGGElement>('.lk-duck')].map((el, i) => ({ el, x: 250 - i * 56, y: 380 + i * 22, dir: 1, to: spot(), pose: 'swim', until: 0 }));
  type Grain = Pt & { el: SVGElement; ready: number; gone: number }; let grains: Grain[] = [];
  const grainHost = $('#lk-grain');
  const quack = (x: number, soft = 1, n = 2) => play((e, t, pan) => {
    for (let i = 0; i < n; i++) {
      const at = t + i * 0.2; const o = e.ctx.createOscillator(); o.type = 'sawtooth'; const len = 0.13; o.frequency.setValueAtTime(250 - i * 14, at); o.frequency.exponentialRampToValueAtTime(165, at + len);
      const f = e.filter('bandpass', 1050, 2.4), g = e.gain(0), pn = e.pan(pan); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.06 * soft * (1 - i * 0.25), at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(f).connect(g).connect(pn).connect(e.master); o.start(at); o.stop(at + len + 0.03);
    }
  }, x);
  const pose = (d: Duck, p: Duck['pose']) => { d.pose = p; d.el.dataset.pose = p; };
  const paintDuck = (d: Duck) => { const s = depth(d.y) * 1.12; d.el.setAttribute('transform', `translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) scale(${(s * d.dir).toFixed(3)} ${s.toFixed(3)})`); };
  const bedtime = (night: boolean) => { grains.forEach((g) => g.el.remove()); grains = []; ducks.forEach((d, i) => { if (night) d.to = { x: west() + 28 + i * 52, y: 436 - i * 14 }; else { pose(d, 'swim'); d.to = spot(); d.until = 0; } }); };
  ducks.forEach((d) => press(d.el, () => {
    ring(d.x, d.y + 2, 1, 0.5);
    if (d.pose === 'sleep') { quack(d.x, 0.35, 1); chip('Shh, asleep', 2200); return; }
    quack(d.x); if (d.pose === 'swim') { d.dir = -d.dir; d.to = spot(d.x + d.dir * 90, d.y + rnd(-25, 25)); }
  }));
  press(thing('oats'), () => {
    if (room.dataset.phase === 'night') { chip('The ducks are asleep', 2600); return; }
    play((e, t) => { for (let i = 0; i < 9; i++) e.burst(t + i * 0.022, 0.03, 0.028, 'bandpass', rnd(3000, 6000), 2, e.master, -0.3); });
    const at = { x: rnd(175, 300), y: rnd(352, 425) }; const now = performance.now();
    for (let i = 0; i < 9; i++) {
      const g = spot(at.x + rnd(-38, 38), at.y + rnd(-14, 14)); const fly = calm.matches ? 1 : rnd(480, 760);
      const o = make('ellipse', { class: 'oat', rx: 2.6, ry: 1.5 }); air.append(o);
      o.animate([{ transform: 'translate(349px,490px)', easing: 'ease-out' }, { transform: `translate(${(349 + g.x) / 2}px,${Math.min(440, g.y) - 70}px)`, easing: 'ease-in' }, { transform: `translate(${g.x}px,${g.y}px)` }], { duration: fly, fill: 'forwards' }).finished.then(() => {
        o.remove(); const el = make('ellipse', { cx: g.x, cy: g.y, rx: 3.2 * depth(g.y), ry: 1.7 * depth(g.y) }); grainHost.append(el); ring(g.x, g.y, 0.35, 0.5, 900);
        grains.push({ ...g, el, ready: now + fly, gone: performance.now() + 26000 });
        while (grains.length > 40) grains.shift()!.el.remove();
      }, () => o.remove());
    }
  });
  const moveDuck = (d: Duck, now: number, dt: number) => {
    if (d.pose === 'dab') { if (now < d.until) return; pose(d, 'swim'); d.to = spot(); }
    if (d.pose === 'sleep') return;
    let best: Grain | null = null; let bd = 1e9; const taken = ducks.find((o) => o !== d)?.to;
    for (const g of grains) { const q = Math.hypot(g.x - d.x, (g.y - d.y) * 2) + (taken && Math.hypot(taken.x - g.x, taken.y - g.y) < 4 ? 400 : 0); if (q < bd) { bd = q; best = g; } }
    if (best) d.to = best;
    const dx = d.to.x - d.x, dy = d.to.y - d.y; const dist = Math.hypot(dx, dy); const s = depth(d.y); const reach = best ? 20 * s : 3;
    if (dist < reach) {
      if (best) { best.el.remove(); grains = grains.filter((g) => g !== best); pose(d, 'dab'); d.until = now + rnd(700, 1500); ring(d.x, d.y, 0.8, 0.5); if (Math.random() < 0.3) quack(d.x, 0.5, 1); return; }
      if (room.dataset.phase === 'night') { d.dir = 1; pose(d, 'sleep'); paintDuck(d); return; }
      if (!d.until) d.until = now + rnd(1500, 5000); else if (now > d.until) { d.until = 0; d.to = spot(); }
      return;
    }
    const v = (best ? 52 : 15) * (0.5 + s * 0.6) * (dt / 1000); d.x += (dx / dist) * Math.min(v, dist); d.y += (dy / dist) * Math.min(v, dist);
    if (Math.abs(dx) > 4) d.dir = dx > 0 ? 1 : -1;
    if (Math.random() < dt / (best ? 260 : 900)) ring(d.x - d.dir * 16 * s, d.y + 1, 0.5, 0.35, 1500);
  };

  // ---------- Kingfisher ----------
  const king = $('#lk-king'); const POSTS: Pt[] = [{ x: 377, y: 366 }, { x: 290, y: 470 }, { x: 570, y: 470 }]; let at = 1; let diving = false;
  const sit = () => { const p = POSTS[at]; king.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${(depth(p.y) * 1.25).toFixed(2)})`); }; sit();
  press(king, async () => {
    if (diving) return; diving = true; const a = POSTS[at]; at = (at + 1) % POSTS.length; const b = POSTS[at];
    play((e, t, pan) => { for (let i = 0; i < 3; i++) { const o = e.tone(t + i * 0.13, 4200, 0.09, 0.014, e.master, 'sine', 0.006); o.frequency.exponentialRampToValueAtTime(5200, t + i * 0.13 + 0.08); } void pan; }, a.x);
    // From the right-hand post it fishes on that side; from the others, on the left.
    const w = a.x > 480 ? { x: rnd(610, 660), y: rnd(330, 350) } : { x: rnd(200, 300), y: rnd(330, 370) };
    const tr = (p: Pt, flip: number, r = 0, k = depth(p.y) * 1.25) => `translate(${p.x}px,${p.y}px) scale(${k * flip},${k}) rotate(${r}deg)`;
    const go = (f: Keyframe[], ms: number) => (calm.matches ? Promise.resolve() : king.animate(f, { duration: ms, fill: 'both' }).finished.then((an) => { an.commitStyles?.(); an.cancel(); }));
    const f1 = w.x > a.x ? 1 : -1, f2 = b.x > w.x ? 1 : -1; king.classList.add('flying');
    try {
      const top = { x: a.x + (w.x - a.x) * 0.7, y: Math.min(a.y, w.y) - 74 };
      await go([{ transform: tr(a, f1), easing: 'ease-out' }, { transform: tr(top, f1, -8), offset: 0.62, easing: 'ease-in' }, { transform: tr(w, f1, 62) }], 1150);
      splash(w.x, w.y, 0.9); plop(w.x, 0.6); king.style.visibility = 'hidden'; await new Promise((r) => setTimeout(r, calm.matches ? 0 : 420)); king.style.visibility = '';
      king.classList.add('fed'); ring(w.x, w.y, 0.8);
      await go([{ transform: tr(w, f2, -40), easing: 'ease-out' }, { transform: tr({ x: (w.x + b.x) / 2, y: Math.min(w.y, b.y) - 54 }, f2, -6), offset: 0.55, easing: 'ease-in-out' }, { transform: tr(b, f2) }], 1300);
    } finally { king.style.transform = ''; king.style.visibility = ''; king.classList.remove('flying'); sit(); setTimeout(() => king.classList.remove('fed'), 2600); diving = false; }
  });

  // ---------- Wind chime: brush along the rods ----------
  const chime = $('#lk-chime'); const rods = [...chime.querySelectorAll<SVGGElement>('.lk-rods g')]; const NOTES = [1046.5, 880, 783.99, 659.25, 587.33];
  const strike = (i: number, vol = 0.045) => { play((e) => e.chime(NOTES[i], vol)); if (!calm.matches) rods[i].animate([{ transform: 'rotate(0)' }, { transform: 'rotate(11deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }], { duration: 1500, easing: 'ease-out' }); };
  let cx = 0; const rodX = (i: number) => 596 + (i - 2) * 6;
  onDrag(chime, { start: (p) => { cx = p.x; }, move: (p) => { rods.forEach((_, i) => { const x = rodX(i); if ((cx < x) !== (p.x < x)) strike(i); }); cx = p.x; } });
  press(chime, () => { if (!ctx.has('wind')) return; [0, 2, 1, 4].forEach((r, i) => setTimeout(() => strike(r, 0.03), i * 130)); });

  // ---------- Reeds: they bow, and after dark a frog leaves in a hurry ----------
  const reeds = scene.querySelector<SVGGElement>('.lk-reeds')!; const stems = [...reeds.querySelectorAll<SVGGElement>('.reed-w')];
  press(reeds, (ev) => {
    const me = ev as MouseEvent | undefined; const right = me?.clientX ? toScene(scene, me.clientX, me.clientY).x > 480 : false;
    if (!calm.matches) stems.slice(right ? 6 : 0, right ? 11 : 6).forEach((r, i) => r.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${right ? -9 : 9}deg)` }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0)' }], { duration: 2400, delay: i * 70, easing: 'ease-in-out' }));
    play((e, t, pan) => e.burst(t, 0.7, 0.04, 'bandpass', 3200, 0.8, e.master, pan, 'pink', 0.2), right ? 900 : 60);
    if (room.dataset.phase !== 'night') return;
    const a = right ? { x: phone.matches ? 796 : 868, y: 480 } : { x: phone.matches ? 184 : 106, y: 480 }; const b = { x: a.x + (right ? -70 : 60), y: 470 };
    const frog = make('path', { class: 'frog', d: 'M-9 3C-8-5 2-8 8-3C11-1 9 3 6 3L10 7L1 4L-7 8L-12 6z' }); air.append(frog); const s = right ? -1 : 1;
    frog.animate([{ transform: `translate(${a.x}px,${a.y}px) scale(${s},1)`, easing: 'ease-out' }, { transform: `translate(${(a.x + b.x) / 2}px,${a.y - 44}px) scale(${s},1)`, easing: 'ease-in' }, { transform: `translate(${b.x}px,${b.y}px) scale(${s},1) rotate(30deg)` }], { duration: calm.matches ? 1 : 620 }).finished.then(() => { frog.remove(); splash(b.x, b.y, 0.8); plop(b.x, 0.8); }, () => frog.remove());
  });

  // ---------- The chair: sit down, and the lake comes closer ----------
  const whole = () => (phone.matches ? [110, 0, 740, 540] : [0, 0, 960, 540]); const seat = () => (phone.matches ? [205, 34, 548, 400] : [150, 80, 640, 360]);
  let view = whole(); let viewRun = 0; const stand = document.getElementById('stand-up')!;
  const look = (to: number[], ms = 1500) => {
    const id = ++viewRun; const from = view; const t0 = performance.now(); if (calm.matches) ms = 0;
    const f = (t: number) => { if (id !== viewRun) return; const k = ms ? clamp((t - t0) / ms, 0, 1) : 1; const q = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; view = from.map((v, i) => v + (to[i] - v) * q); scene.setAttribute('viewBox', view.map((v) => v.toFixed(2)).join(' ')); if (k < 1) requestAnimationFrame(f); }; f(t0);
  };
  const rise = (ms = 1200) => { if (!room.classList.contains('seated')) return; room.classList.remove('seated'); look(whole(), ms); };
  press(thing('chair'), () => { room.classList.add('seated'); look(seat()); stand.focus({ preventScroll: true }); play((e, t) => e.burst(t, 0.12, 0.05, 'lowpass', 420, 1.5, e.master, 0, 'pink')); });
  stand.addEventListener('click', (ev) => { ev.stopPropagation(); rise(); thing('chair').focus({ preventScroll: true }); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') rise(); });

  look(whole(), 0); phone.addEventListener('change', () => look(room.classList.contains('seated') ? seat() : whole(), 0));

  // ---------- One slow clock for the boat and the ducks, only while you are here ----------
  let raf = 0; let last = 0;
  const tick = (t: number) => {
    raf = here() && !document.hidden ? requestAnimationFrame(tick) : 0; const dt = Math.min(50, t - last); last = t;
    if (room.classList.contains('breathing')) return;
    boat = boatStep(boat, dt, hold, home); paintBoat();
    const sp = Math.hypot(boat.vx, boat.vy); if (sp > 14 && t > wakeAt) { wakeAt = t + 190; ring(boat.x - Math.sign(boat.vx) * 40, boat.y + 4, 1, 0.45, 2000); }
    for (const g of grains) if (t > g.gone) g.el.remove(); grains = grains.filter((g) => t <= g.gone);
    if (!calm.matches || grains.length) for (const d of ducks) { moveDuck(d, t, dt); paintDuck(d); }
  };
  const wake = () => { if (!raf && here() && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  document.addEventListener('visibilitychange', wake);
  new MutationObserver(wake).observe(room, { attributes: true, attributeFilter: ['data-room'] });
  paintBoat(); ducks.forEach(paintDuck);

  return {
    /** Walk in: the light matches the visitor's own time of day. */
    enter(phase: string) {
      orbRun++; orb.moon = phase === 'night'; orb.x = phase === 'dawn' ? 250 : phase === 'dusk' ? 700 : 800;
      orb.y = ridgeAt(orb.x) - (phase === 'dusk' ? 14 : phase === 'dawn' ? 26 : 66); paintOrb();
      bedtime(orb.moon); if (orb.moon) ducks.forEach((d) => { d.x = d.to.x; d.y = d.to.y; d.dir = 1; pose(d, 'sleep'); paintDuck(d); });
      wake();
    },
    leave() { orbRun++; rise(0); },
  };
}
