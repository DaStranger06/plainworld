// Cozy room (/calm/): a room that answers you. Roll the wool to the cat and it bats it back, stroke the cat,
// put logs on the fire, draw the curtains, change the record, drink the tea, turn a page, sit down.
// Nothing keeps score and nothing can go wrong. The sums live in cozy.ts, the drawing in Cozy.astro.
import type { Engine, SoundId } from './calm-audio';
import { batted, cloth, fireHeat, FLOOR, near, pull, rollStep, type Ball, type Pt } from './cozy';
import { onDrag } from './calm-drag';
import { initSeat, phone } from './calm-seat';

type Ctx = {
  room: HTMLElement; engine: () => Promise<Engine>; chip: (text: string, ms?: number) => void;
  press: (el: Element, go: (ev?: Event) => void) => void; has: (id: SoundId) => boolean; sound: (id: SoundId, on: boolean) => Promise<void>;
  /** Puts the next record on the shelf in hand and gives its name. */
  nextRecord: () => string;
  openSheet: (build: (c: HTMLElement) => void) => void; closeSheet: () => void;
};
const NS = 'http://www.w3.org/2000/svg';
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function initCozy(ctx: Ctx) {
  const { room, engine, chip, press } = ctx;
  const scene = document.querySelector<SVGSVGElement>('.scene[data-room="cozy"]')!;
  const $ = <T extends SVGElement = SVGGElement>(q: string) => scene.querySelector<T>(q)!;
  const thing = (name: string) => $(`[data-cozy="${name}"]`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const here = () => room.dataset.room === 'cozy';
  const play = async (fn: (e: Engine, t: number) => void) => { try { const e = await engine(); fn(e, e.ctx.currentTime + 0.01); } catch {} };
  const thud = (vol = 0.05, f = 420) => play((e, t) => e.burst(t, 0.12, vol, 'lowpass', f, 1.5, e.master, 0, 'pink'));

  // ---------- The ball of wool ----------
  const back = $('.cz-ball.back'), front = $('.cz-ball.front'), hit = thing('wool'), thread = $<SVGPathElement>('.cz-thread');
  let ball: Ball = { x: 676, y: 466, vx: 0, vy: 0, turn: 20 }; let held = false; let grip = { x: 0, y: 0 }; let trail: Pt[] = [{ x: 700, y: 474 }, { x: 690, y: 472 }]; let still = 0;
  const paintBall = () => {
    const s = near(ball.y); const at = `translate(${ball.x.toFixed(1)} ${ball.y.toFixed(1)}) scale(${s.toFixed(3)})`; const infront = ball.y > 444;
    for (const [el, on] of [[back, !infront], [front, infront]] as const) { el.style.display = on ? '' : 'none'; if (on) { el.setAttribute('transform', at); el.querySelector('.turn')!.setAttribute('transform', `translate(0 -9) rotate(${ball.turn.toFixed(1)})`); } }
    hit.setAttribute('transform', at);
    const pts = [...trail, ball]; let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) d += `Q${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${((pts[i].x + pts[i + 1].x) / 2).toFixed(1)} ${((pts[i].y + pts[i + 1].y) / 2).toFixed(1)}`;
    thread.setAttribute('d', `${d}L${ball.x.toFixed(1)} ${ball.y.toFixed(1)}`);
  };
  const unwind = () => { const l = trail[trail.length - 1]; if (Math.hypot(ball.x - l.x, ball.y - l.y) < 9) return; trail.push({ x: ball.x, y: ball.y + rnd(-1.5, 1.5) }); if (trail.length > 34) trail.shift(); };
  const push = (v: Pt) => { ball.vx = Math.max(-620, Math.min(620, v.x)); ball.vy = Math.max(-260, Math.min(260, v.y)); still = 0; wakeCat(); wake(); };
  onDrag(hit, {
    start: (p) => { held = true; grip = { x: ball.x - p.x, y: ball.y - p.y }; wakeCat(); wake(); },
    move: (p) => {
      const to = { x: Math.max(FLOOR.left, Math.min(FLOOR.right, p.x + grip.x)), y: Math.max(FLOOR.top, Math.min(FLOOR.bottom, p.y + grip.y)) };
      const n = rollStep({ ...ball, x: to.x, y: to.y, vx: 0, vy: 0 }, 0); ball = { x: n.x, y: n.y, vx: 0, vy: 0, turn: ball.turn + (n.x - ball.x) * 5 }; unwind(); if (n.bat) paw();
    },
    end: (_p, v) => { held = false; push({ x: v.x * 1000, y: v.y * 1000 }); },
  });
  press(hit, () => { const dx = 592 - ball.x; push({ x: Math.sign(dx || 1) * rnd(230, 320), y: (446 - ball.y) * 2.4 }); });

  // ---------- The cat ----------
  const cat = $('.cz-cat'); const pupils = $('.cz-pupils'); let sleepy = 0; let pawAt = 0; let petted = 0; let purrIsMine = false;
  const wakeCat = () => { cat.classList.add('awake'); sleepy = performance.now() + 7000; };
  const paw = () => {
    const now = performance.now(); if (now - pawAt < 420) return; pawAt = now; wakeCat();
    play((e, t) => e.burst(t, 0.07, 0.03, 'lowpass', 700, 1, e.master, 0.1, 'pink'));
    if (calm.matches) return;
    if (ball.x < 592) $('.cz-paw').animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(-9px,-5px) rotate(24deg)', opacity: 1, offset: 0.35 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out' });
    else $('.cz-tail').animate([{ transform: 'none' }, { transform: 'translate(7px,-3px) rotate(-7deg)', offset: 0.4 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
  };
  let stroked = 0;
  onDrag(cat, {
    start: () => { stroked = 0; cat.classList.add('stroked'); },
    move: (_p, d) => {
      stroked += Math.hypot(d.x, d.y); if (stroked < 36) return; stroked = 0; petted = performance.now() + 9000; wake();
      play((e, t) => e.burst(t, 0.16, 0.012, 'bandpass', 2600, 0.9, e.master, 0.1, 'pink', 0.05));
      if (!ctx.has('purr') && !purrIsMine) { purrIsMine = true; ctx.sound('purr', true); }
    },
    end: () => setTimeout(() => cat.classList.remove('stroked'), 1600),
  });
  // Tapping it is a choice to keep the purr on or off, so the stroke's own timer lets go of it.
  cat.addEventListener('click', () => { purrIsMine = false; }, true);

  // ---------- The fire ----------
  const basket = thing('logs'); const hands = $('.cz-hands'); const stove = $('[data-sound="fire"]'); const inFire = $('.cz-burnlog'); let logs: number[] = [];
  const LOG = '<path class="bark" d="M-17-7H13V7h-30z"/><path class="bark-l" d="M-14-3H8M-10 3H10"/><ellipse class="end" cx="14" rx="5" ry="7"/><path class="ringl" d="M14-4c3 0 3 8 0 8s-3-8 0-8z"/>';
  const newLog = () => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'cz-log'); g.innerHTML = LOG; hands.append(g); return g; };
  const mouth = { x: 852, y: 354 }; const atDoor = (p: Pt) => p.x > 772 && p.x < 936 && p.y > 282 && p.y < 404;
  const feed = async () => {
    logs = [...logs.filter((t) => performance.now() - t < 50000), performance.now()].slice(-6); wake();
    play((e, t) => { e.burst(t, 0.16, 0.09, 'lowpass', 300, 1.4, e.master, 0.45, 'pink'); for (let i = 0; i < 9; i++) e.burst(t + 0.1 + Math.random() * 1.1, 0.02, rnd(0.015, 0.05), 'bandpass', rnd(1400, 4200), 2.5, e.master, 0.45); });
    if (!calm.matches) for (let i = 0; i < 10; i++) {
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', String(rnd(0.8, 1.7))); $('.cz-sparks').append(c); const x = rnd(824, 882);
      c.animate([{ transform: `translate(${x}px,364px)`, opacity: 1 }, { transform: `translate(${x + rnd(-14, 14)}px,${rnd(308, 330)}px)`, opacity: 0 }], { duration: rnd(600, 1300), delay: rnd(0, 300), easing: 'ease-out', fill: 'backwards' }).finished.then(() => c.remove(), () => c.remove());
    }
    if (!ctx.has('fire')) await ctx.sound('fire', true);
  };
  const fly = (g: SVGElement, a: Pt, b: Pt, ms: number, lift: number, small = 1) => g.animate([
    { transform: `translate(${a.x}px,${a.y}px)`, easing: 'ease-out' }, { transform: `translate(${(a.x + b.x) / 2}px,${Math.min(a.y, b.y) - lift}px) rotate(-14deg)`, easing: 'ease-in' }, { transform: `translate(${b.x}px,${b.y}px) scale(${small})` }], { duration: calm.matches ? 1 : ms, fill: 'forwards' }).finished.catch(() => {});
  let log: SVGElement | null = null;
  onDrag(basket, {
    start: () => { log = newLog(); thud(0.04, 900); },
    move: (p) => { if (log) log.style.transform = `translate(${p.x}px,${p.y}px)`; stove.classList.toggle('ready', atDoor(p)); },
    end: async (p, v) => {
      const g = log!; log = null; stove.classList.remove('ready'); const to = { x: p.x + v.x * 180, y: p.y + v.y * 180 };
      if (atDoor(p) || atDoor(to)) { await fly(g, p, mouth, 260, 4, 0.8); g.remove(); feed(); } else { await fly(g, p, { x: 770, y: 404 }, 420, 16); g.remove(); thud(0.05, 500); }
    },
  });
  press(basket, async () => { const g = newLog(); await fly(g, { x: 770, y: 400 }, mouth, 620, 34, 0.8); g.remove(); feed(); });

  // ---------- The curtains ----------
  const curtains = thing('curtains'); let shut = 0; let curtainRun = 0; let side: 'left' | 'right' = 'left'; let lastSwish = 0;
  const muffle = () => play((e, t) => { for (const id of ['rain', 'thunder', 'wind'] as SoundId[]) { const c = e.ch[id]; if (!c.on) continue; c.out.gain.cancelScheduledValues(t); c.out.gain.setTargetAtTime(c.vol * (1 - shut * 0.6), t, 0.25); } });
  const paintCurtains = () => {
    scene.style.setProperty('--shut', shut.toFixed(3));
    scene.classList.toggle('drawn', shut > 0);
    for (const k of ['left', 'right'] as const) {
      const c = cloth(k, shut); $(`.cz-cloth.${k}`).style.strokeWidth = c.width.toFixed(1); scene.querySelectorAll(`[data-cloth="${k}"]`).forEach((p) => p.setAttribute('d', c.shape));
      $(`.cz-cloth.${k}`).querySelectorAll('.fold').forEach((f, i) => f.setAttribute('d', c.folds[i]));
    }
  };
  const swish = () => play((e, t) => e.burst(t, 0.3, 0.022, 'bandpass', rnd(1500, 2300), 0.8, e.master, side === 'left' ? -0.2 : 0.2, 'pink', 0.08));
  const drawTo = (to: number, ms = 900) => {
    const id = ++curtainRun; const from = shut; const t0 = performance.now(); if (calm.matches) ms = 0; if (Math.abs(to - from) > 0.2) swish();
    const f = (t: number) => { if (id !== curtainRun) return; const k = ms ? Math.max(0, Math.min(1, (t - t0) / ms)) : 1; shut = from + (to - from) * (1 - (1 - k) ** 3); paintCurtains(); if (k < 1) requestAnimationFrame(f); else muffle(); }; f(t0);
  };
  onDrag(curtains, {
    start: (p) => { curtainRun++; side = p.x < 560 ? 'left' : 'right'; },
    move: (_p, d) => { shut = pull(shut, side, d.x); paintCurtains(); const now = performance.now(); if (Math.abs(d.x) > 1.5 && now - lastSwish > 220) { lastSwish = now; swish(); } },
    end: () => { if (shut < 0.12) drawTo(0, 300); else if (shut > 0.86) drawTo(1, 300); else muffle(); },
  });
  // Drawn curtains open again with a tap; open ones let the wind in, as before.
  const reopen = (ev: Event) => { if (shut < 0.5) return; ev.stopImmediatePropagation(); ev.preventDefault(); drawTo(0); };
  curtains.addEventListener('click', reopen, true);
  curtains.addEventListener('keydown', (ev) => {
    const k = (ev as KeyboardEvent).key; if (k === 'ArrowDown' || k === 'ArrowUp') { ev.preventDefault(); drawTo(k === 'ArrowDown' ? 1 : 0); } else if (k === 'Enter' || k === ' ') reopen(ev);
  }, true);

  // ---------- Records ----------
  let changing = false; const sleeve = $('.cz-sleeve'); const COVERS = ['#c98a3c', '#7d5a86', '#d9cbb2', '#b9503a', '#5c7f86']; let cover = 0;
  press(thing('records'), async () => {
    if (changing) return; changing = true;
    try {
      if (ctx.has('lofi')) await ctx.sound('lofi', false);
      sleeve.style.fill = COVERS[cover++ % COVERS.length]; play((e, t) => e.burst(t, 0.25, 0.03, 'bandpass', 1200, 0.9, e.master, -0.25, 'pink', 0.06));
      if (!calm.matches) await sleeve.animate([{ transform: 'translateY(0)', opacity: 1, easing: 'cubic-bezier(.3,.7,.3,1)' }, { transform: 'translateY(-22px)', opacity: 1, offset: 0.4 }, { transform: 'translateY(-22px)', opacity: 1, offset: 0.6, easing: 'ease-in' }, { transform: 'translateY(0)', opacity: 1 }], { duration: 1100 }).finished.catch(() => {});
      const name = ctx.nextRecord(); if (!here()) return; chip(name, 3000); await ctx.sound('lofi', true);
    } finally { changing = false; }
  });

  // ---------- Tea ----------
  const mug = thing('mug'); const tea = $('.cz-tea'); const LEVELS = [[475, 15, 3], [476.4, 13.6, 2.3], [477.6, 11, 1.4], [0, 0, 0]]; let drunk = 0; let sipping = false;
  const paintTea = () => { const [cy, rx, ry] = LEVELS[drunk]; tea.setAttribute('cy', String(cy)); tea.setAttribute('rx', String(rx)); tea.setAttribute('ry', String(ry)); scene.style.setProperty('--tea', String(1 - drunk / 3)); mug.setAttribute('aria-label', drunk === 3 ? 'Empty mug: pour another' : 'Mug of tea: take a sip'); };
  press(mug, async () => {
    if (sipping) return; sipping = true; const refill = drunk === 3;
    try {
      const up = { transform: 'translate(-26px,92px) scale(1.7) rotate(-5deg)' };
      const go = (f: Keyframe[], ms: number) => (calm.matches ? Promise.resolve() : mug.animate(f, { duration: ms, fill: 'both', easing: 'cubic-bezier(.45,0,.25,1)' }).finished.catch(() => {}));
      await go([{ transform: 'none' }, up], 800);
      if (refill) { play((e, t) => { const o = e.tone(t, 380, 1.1, 0.012, e.master, 'sine', 0.1); o.frequency.exponentialRampToValueAtTime(900, t + 1); e.burst(t, 1.2, 0.05, 'bandpass', 1500, 1, e.master, 0.3, 'pink', 0.1); }); drunk = 0; await wait(1300); }
      else { play((e, t) => { e.burst(t, 0.34, 0.03, 'bandpass', 2400, 1.6, e.master, 0.2, 'pink', 0.12); e.tone(t + 0.5, 170, 0.12, 0.03, e.master, 'sine', 0.02); }); drunk++; await wait(700); }
      paintTea(); await go([up, { transform: 'none' }], 800); mug.getAnimations().forEach((a) => a.cancel()); play((e, t) => e.burst(t, 0.05, 0.05, 'bandpass', 900, 3, e.master, 0.3));
    } finally { sipping = false; }
  });

  // ---------- The book: a strange fact on every page ----------
  const leaf = $('.cz-leaf'); let page = -1;
  const flip = () => {
    play((e, t) => e.burst(t, 0.28, 0.035, 'bandpass', 3200, 0.7, e.master, 0.2, 'pink', 0.12));
    return calm.matches ? Promise.resolve() : leaf.animate([{ transform: 'scale(1,1)', opacity: 1 }, { transform: 'scale(.05,2.1)', opacity: 1, offset: 0.5 }, { transform: 'scale(-1,1)', opacity: 1 }], { duration: 620, easing: 'ease-in-out' }).finished.catch(() => {});
  };
  press(thing('book'), async () => {
    const [{ FACTS }] = await Promise.all([import('../data/daily'), flip()]); if (!here()) return;
    if (page < 0) page = Math.floor(Math.random() * FACTS.length);
    ctx.openSheet((c) => {
      const q = document.createElement('p'); q.className = 'cz-fact'; const why = document.createElement('p'); const src = document.createElement('p'); src.className = 'meta';
      const fill = () => { page = (page + 1) % FACTS.length; const f = FACTS[page]; q.textContent = f.text; why.textContent = f.why; src.textContent = `Source: ${f.source.title}`; };
      const acts = document.createElement('div'); acts.className = 'acts'; const b = (t: string, go: () => void, cls = '') => { const e = document.createElement('button'); e.type = 'button'; e.textContent = t; e.className = cls; e.onclick = go; acts.append(e); };
      const text = document.createElement('div'); text.setAttribute('aria-live', 'polite'); text.append(q, why, src);
      b('Turn the page', () => { fill(); flip(); }, 'main'); b('Put it down', ctx.closeSheet); fill(); c.classList.add('cz-page'); c.append(text, acts);
    });
  });

  // ---------- The armchair ----------
  const { rise } = initSeat({
    room, id: 'cozy', scene, chair: thing('chair'), press,
    whole: () => (phone.matches ? [176, 0, 784, 540] : [0, 0, 960, 540]), near: () => (phone.matches ? [424, 104, 520, 358.2] : [380, 132, 580, 326.25]),
    onSit: () => thud(),
  });

  // ---------- One clock, only while something is moving ----------
  let raf = 0; let last = 0; let heat = -1; let lastPupil = 9;
  const tick = (t: number) => {
    const dt = Math.min(40, t - last); last = t; let busy = held;
    if (!held && (ball.vx || ball.vy)) { const n = rollStep(ball, dt); ball = n; if (n.bat) { paw(); if (!calm.matches) { const v = batted(n); ball.vx = v.x; ball.vy = v.y; } } unwind(); busy = true; still = t; }
    else if (!held && trail.length > 3 && t - still > 2600) { trail.shift(); trail.shift(); if (trail.length < 2) trail = trail.slice(-2); busy = true; }
    if (trail.length > 3) busy = true; if (busy) paintBall();
    if (cat.classList.contains('awake')) {
      if (busy && (held || ball.vx || ball.vy)) sleepy = t + 7000; if (t > sleepy) cat.classList.remove('awake'); busy = true;
      const px = Math.max(-1.1, Math.min(1.1, (ball.x - 554) / 60)); if (Math.abs(px - lastPupil) > 0.08) { lastPupil = px; pupils.setAttribute('transform', `translate(${px.toFixed(2)} 0)`); }
    }
    if (logs.length) {
      // Putting the fire out puts the logs out too.
      if (!ctx.has('fire') && t - logs[logs.length - 1] > 1500) logs = [];
      const h = fireHeat(logs, t); if (!h && t - (logs[logs.length - 1] || 0) > 2000) logs = [];
      if (Math.abs(h - heat) > 0.012 || !logs.length) { heat = logs.length ? h : 0; scene.style.setProperty('--heat', heat.toFixed(3)); inFire.style.opacity = String(Math.min(1, heat * 3)); } busy = true;
    }
    if (petted) { if (t > petted) { petted = 0; if (purrIsMine) { purrIsMine = false; if (ctx.has('purr')) ctx.sound('purr', false); } } else busy = true; }
    raf = busy && here() && !document.hidden ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf && here() && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  document.addEventListener('visibilitychange', wake); new MutationObserver(wake).observe(room, { attributes: true, attributeFilter: ['data-room'] });
  paintBall(); paintCurtains(); paintTea();

  return { leave() { rise(0); if (shut) drawTo(0, 0); } };
}
