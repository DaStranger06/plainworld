// Night train (/calm/): you drive it. A speed lever, a whistle, a map to choose the stop, tunnels into new places,
// things outside that answer a tap, an orange that rolls, a blind, a pack of cards, a berth. No scores, no clock. The sums live in train.ts, the drawing in Train.astro.
import type { Engine, SoundId } from './calm-audio';
import { onDrag, toScene } from './calm-drag';
import { initSeat, phone } from './calm-seat';
import { deal, FACES, FLOOR, LANDS, leverAt, resting, roll, start, throttleAt, TOP, travel, type Ball, type Trip } from './train';

type Ctx = {
  room: HTMLElement; engine: () => Promise<Engine>; chip: (text: string, ms?: number) => void; press: (el: Element, go: (ev?: Event) => void) => void;
  has: (id: SoundId) => boolean; sound: (id: SoundId, on: boolean) => Promise<void>; openSheet: (build: (c: HTMLElement) => void, wide?: boolean) => void; closeSheet: () => void;
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function initTrain({ room, engine, chip, press, has, sound, openSheet, closeSheet }: Ctx) {
  const scene = document.querySelector<SVGSVGElement>('.scene[data-room="train"]')!;
  const $ = <T extends SVGElement = SVGGElement>(q: string) => scene.querySelector<T>(q)!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const here = () => room.dataset.room === 'train';
  const play = async (fn: (e: Engine, t: number) => void) => { try { const e = await engine(); fn(e, e.ctx.currentTime + 0.01); } catch {} };

  const all = <T extends SVGElement = SVGGElement>(q: string) => [...scene.querySelectorAll<T>(q)];
  const make = (tag: string, attrs: Record<string, string | number>) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag) as SVGElement; for (const k in attrs) e.setAttribute(k, String(attrs[k])); return e; };
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const later = (fn: () => void, ms: number) => window.setTimeout(() => { if (here()) fn(); }, ms);

  // ---------- The ride ----------
  let t: Trip = start(); let throttle = 0; let raf = 0; let last = 0; let lastOn = false; let syncing = false; let waiting = 0; let after = 1; let eng: Engine | null = null;
  const lands = LANDS.map((l) => { const g = $(`.tr-land[data-land="${l.id}"]`); return { g, far: g.querySelector<SVGGElement>('.far')!, mid: g.querySelector<SVGGElement>('.mid')! }; });
  const near = $('.tr-near .run'), station = $('.tr-station'), sign = $<SVGTextElement>('.tr-sign'), dot = $('.tr-here'), tunnel = $('.tr-tunnel'), stops = all('.tr-stop');
  const slide = (el: SVGElement, x: number) => { el.style.transform = `translateX(${x.toFixed(1)}px)`; };
  let shown = -1, heading = -1;
  const paint = () => {
    if (shown !== t.land) { lands.forEach(({ g }, i) => g.classList.toggle('on', i === t.land)); shown = t.land; }
    const L = lands[t.land]; slide(L.far, -((t.went * 0.075) % 620)); slide(L.mid, -((t.went * 0.24) % 620)); slide(near, -(t.went % 230));
    station.style.visibility = t.at === null ? 'hidden' : 'visible'; if (t.at !== null) slide(station, t.at);
    tunnel.style.visibility = t.tunnel ? 'visible' : 'hidden'; if (t.tunnel) slide(tunnel, 250 + t.tunnel.x);
    const to = t.tunnel?.to ?? t.land; if (heading !== to) { heading = to; dot.style.transform = `translate(${LANDS[to].x}px,${LANDS[to].y}px)`; }
    stops.forEach((s, i) => s.classList.toggle('next', t.goal === i));
  };
  const rush = () => play((e, at) => { e.burst(at, 2.4, 0.09, 'lowpass', 380, 0.7, e.master, 0.2, 'pink', 0.5); e.burst(at + 0.2, 1.8, 0.03, 'bandpass', 700, 0.6, e.master, -0.2, 'pink', 0.5); });
  const arrive = () => {
    after = throttle || 1; setLever(0); chip(LANDS[t.land].name, 4000);
    play((e, q) => { e.burst(q, 1.3, 0.035, 'highpass', 3200, 0.5, e.master, -0.2, 'white', 0.1); e.tone(q + 1.1, 659.25, 1.6, 0.03, e.master, 'sine', 0.01); e.tone(q + 1.55, 523.25, 2, 0.03, e.master, 'sine', 0.01); });
    clearTimeout(waiting); waiting = later(() => { if (t.state === 'here') { toot(0.35); setLever(after); } }, 16000);
  };
  const step = (now: number) => {
    raf = 0; if (!here()) return; const dt = last ? now - last : 16; last = now; const was = t;
    t = travel(t, dt, throttle); if (eng) eng.trainSpeed = clamp(t.rate, 0.35, 2.2);
    // With reduced motion the view changes place without sliding there.
    if (calm.matches) { if (t.tunnel) t = { ...t, land: t.tunnel.to, tunnel: null, since: 0 }; if (t.state === 'coming') t = { ...t, state: 'here', at: 0, rate: 0, goal: null }; if (t.state === 'leaving') t = { ...t, state: 'free', at: null }; t.went = was.went; }
    if (!was.tunnel && t.tunnel) rush(); if (was.state !== 'coming' && t.state === 'coming') sign.textContent = LANDS[t.land].name; if (was.state !== 'here' && t.state === 'here') { sign.textContent = LANDS[t.land].name; arrive(); }
    paint(); rollOrange(dt, (t.rate - was.rate) / (Math.min(dt, 100) / 1000)); turnWheels(dt);
    if (t.rate > 0 || throttle > 0 && t.state !== 'here' || t.goal !== null || !resting(ball) || spin > 1) raf = requestAnimationFrame(step); else last = 0;
  };
  const kick = () => { if (!raf && here()) { last = 0; raf = requestAnimationFrame(step); } };

  // ---------- The speed lever ----------
  const lever = $('[data-train="lever"]'), arm = $('.tr-arm'); let notch = 0;
  const paintLever = () => { const p = leverAt(throttle); arm.setAttribute('transform', `rotate(${(-48 + p * 96).toFixed(1)} 640 442)`); lever.setAttribute('aria-valuenow', String(Math.round(p * 100))); lever.setAttribute('aria-valuetext', p === 0 ? 'Stopped' : p < 0.45 ? 'Slow' : p < 0.8 ? 'Steady' : 'Fast'); };
  // The wheels are heard whenever the lever is on. One change at a time, always ending on the latest wish.
  const sync = async () => { if (syncing) return; syncing = true; try { eng = await engine(); while (here() && has('train') !== throttle > 0) await sound('train', throttle > 0); } catch {} syncing = false; };
  const setLever = (v: number) => { throttle = v; paintLever(); const n = Math.round(leverAt(v) * 8); if (n !== notch) { notch = n; play((e, q) => e.burst(q, 0.03, 0.06, 'bandpass', 1100 + n * 90, 3, e.master, 0.2)); } if (v > 0) clearTimeout(waiting); sync(); kick(); };
  const pull = (p: { x: number; y: number }) => setLever(throttleAt(clamp((Math.atan2(p.x - 640, Math.max(6, 442 - p.y)) * 180 / Math.PI + 48) / 96, 0, 1)));
  onDrag(lever, { start: pull, move: pull }); lever.addEventListener('mousedown', (ev) => ev.preventDefault()); // no focus box after a touch; Tab still reaches it
  press(lever, () => setLever(throttle === 0 ? 1 : throttle < 1.5 ? TOP : 0));
  lever.addEventListener('keydown', (ev) => { const k = (ev as KeyboardEvent).key; const d = k === 'ArrowRight' || k === 'ArrowUp' ? 0.12 : k === 'ArrowLeft' || k === 'ArrowDown' ? -0.12 : 0; if (!d) return; ev.preventDefault(); ev.stopPropagation(); setLever(throttleAt(clamp(leverAt(throttle) + d, 0, 1))); });
  // The compartment, or the sounds list, can start and stop the train too: the lever follows.
  const watch = () => { if (!here()) return; const on = room.classList.contains('on-train'); if (on !== lastOn) { lastOn = on; if (!syncing) { if (on && !throttle) { throttle = 1; engine().then((e) => { eng = e; }, () => {}); } else if (!on) throttle = 0; paintLever(); } } kick(); };
  new MutationObserver(watch).observe(room, { attributes: true, attributeFilter: ['class', 'data-room'] });

  // ---------- The route map ----------
  stops.forEach((s, i) => press(s, () => {
    if (t.state === 'here' && t.land === i) { chip(LANDS[i].name, 2500); return; }
    if (t.state === 'coming') { chip(`Next stop, ${LANDS[t.land].name}`, 2500); return; }
    t = { ...t, goal: i }; chip(`Next stop, ${LANDS[i].name}`, 3500); setLever(Math.max(1, throttle)); paint();
  }));

  // ---------- The whistle: the further you pull, the higher and louder it sings ----------
  const cord = $('[data-train="whistle"]'), knob = cord.querySelector<SVGGElement>('.pull')!, rope = cord.querySelector('.rope')!; const steam = $('.tr-steam');
  let blow: { set: (d: number) => void; stop: () => void } | null = null; let wantBlow = false; let puffs = 0; let back = 0;
  const hang = (d: number) => { knob.setAttribute('transform', `translate(0 ${d.toFixed(1)})`); rope.setAttribute('d', `M748 58V${(152 + d).toFixed(1)}`); };
  const puff = () => { if (calm.matches) return; const x = rnd(600, 730), y = rnd(96, 128); const p = make('ellipse', { cx: x, cy: y, rx: rnd(26, 40), ry: rnd(14, 22) }); steam.append(p); p.animate([{ opacity: 0, transform: 'translate(40px,0) scale(.5)' }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: `translate(${-160 - t.rate * 190}px,${rnd(10, 34)}px) scale(1.9)` }], { duration: 2300, easing: 'ease-out' }).finished.then(() => p.remove(), () => p.remove()); };
  const voice = async (d: number) => {
    wantBlow = true; let e: Engine; try { e = await engine(); } catch { return; } if (!wantBlow || blow) return;
    const c = e.ctx, g = c.createGain(); g.gain.value = 0; g.connect(e.master); g.connect(e.verbIn);
    const os = [311.1, 370, 466.2, 554.4].map((f, i) => { const o = c.createOscillator(), v = c.createGain(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = f * 0.94; v.gain.value = 0.25; o.connect(v).connect(g); o.start(); return { o, f }; });
    const air = c.createBufferSource(); air.buffer = e.noise.pink; air.loop = true; const ag = c.createGain(); ag.gain.value = 0.12; air.connect(e.filter('bandpass', 1500, 0.7)).connect(ag).connect(g); air.start();
    const set = (k: number) => { const now = c.currentTime; g.gain.setTargetAtTime(0.05 + k * 0.1, now, 0.06); os.forEach(({ o, f }) => o.frequency.setTargetAtTime(f * (0.94 + k * 0.12), now, 0.07)); };
    blow = { set, stop: () => { const now = c.currentTime; g.gain.setTargetAtTime(0, now, 0.09); os.forEach(({ o, f }) => { o.frequency.setTargetAtTime(f * 0.86, now, 0.12); o.stop(now + 0.7); }); air.stop(now + 0.7); setTimeout(() => g.disconnect(), 1500); } }; set(d);
  };
  const hush = () => { wantBlow = false; blow?.stop(); blow = null; clearInterval(puffs); puffs = 0; };
  const sing = (d: number) => { if (blow) blow.set(d); else voice(d); if (!puffs) { puff(); puffs = window.setInterval(puff, 170); } };
  const toot = (secs = 0.6) => { hang(22); sing(0.5); window.setTimeout(() => { hush(); hang(0); }, secs * 1000); };
  let depth = 0;
  onDrag(cord, {
    start: () => { depth = 0; clearTimeout(back); }, move: (_, d) => { depth = clamp(depth + d.y, 0, 60); hang(depth); if (depth > 8) sing((depth - 8) / 52); else hush(); },
    end: () => { const blew = !!puffs; hush(); hang(0); if (!calm.matches) knob.animate([{ transform: `translateY(${depth}px)` }, { transform: 'translateY(-7px)', offset: 0.45 }, { transform: 'translateY(3px)', offset: 0.75 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); if (blew) reply(); },
  });
  press(cord, () => { toot(); reply(); });
  // Whoever is outside answers the whistle.
  const reply = () => { clearTimeout(back); if (t.tunnel && t.tunnel.x < 300) { back = later(() => toot(0.25), 700); return; } back = later(() => [
    () => pick('sheep', 5).forEach((s, i) => later(() => act(s), i * 160)), () => owl(),
    () => { pick('window', 14).forEach((w, i) => later(() => { w.classList.toggle('on'); }, i * 70)); bell(); },
    () => { pick('boat', 3).forEach((b, i) => later(() => act(b, i > 0), i * 300)); pick('lighthouse', 2).forEach((l) => act(l)); },
  ][t.land](), 1000); };

  // ---------- Outside the window ----------
  const pick = (what: string, n: number) => { const pane = $('.tr-fog').getBoundingClientRect(); return all(`.tr-land.on [data-out="${what}"]`).filter((e) => { const q = e.getBoundingClientRect(); const x = q.left + q.width / 2; return x > pane.left && x < pane.right; }).sort(() => Math.random() - 0.5).slice(0, n); };
  const move = (el: Element | null, frames: Keyframe[], ms: number) => { if (el && !calm.matches) el.animate(frames, { duration: ms, easing: 'ease-in-out' }); };
  const baa = () => play((e, q) => { const f = rnd(300, 420); for (let i = 0; i < 9; i++) e.tone(q + i * 0.055, f * (i % 2 ? 1.05 : 1), 0.07, 0.022, e.master, 'sawtooth', 0.01); });
  const hoot = () => play((e, q) => [0, 0.45, 0.62].forEach((d, i) => e.tone(q + d, i ? 340 : 370, i === 2 ? 0.7 : 0.3, 0.05, e.verbIn, 'sine', 0.06)));
  const bell = () => play((e, q) => [0, 1.1].forEach((d) => { e.tone(q + d, 392, 2.6, 0.05, e.master, 'sine', 0.004); e.tone(q + d, 1053, 1.2, 0.014, e.master, 'sine', 0.003); }));
  const horn = () => play((e, q) => { e.tone(q, 146.8, 1.3, 0.05, e.master, 'triangle', 0.12); e.tone(q, 220, 1.3, 0.025, e.master, 'triangle', 0.12); });
  const owl = (x = 700, y = 180) => { hoot(); const o = $('.tr-owl'); if (calm.matches) return; o.style.visibility = 'visible'; move(o.firstElementChild, Array.from({ length: 21 }, (_, i) => ({ transform: `scaleY(${i % 2 ? -0.5 : 1})` })), 3600); o.animate([{ transform: `translate(${x}px,${y}px) scale(.7)` }, { transform: `translate(${x - 190}px,${y - 60}px) scale(1.1)` }, { transform: 'translate(210px,130px) scale(1.3)' }], { duration: 3600, easing: 'ease-in-out' }).finished.then(() => { o.style.visibility = 'hidden'; }, () => {}); };
  const star = (x: number, y: number) => { const p = make('path', { d: `M${x} ${y}l46-20` }); $('.tr-shoot').append(p); play((e, q) => [1318.5, 1568, 2093].forEach((f, i) => e.tone(q + i * 0.07, f, 0.9, 0.012, e.master, 'sine', 0.01))); p.animate([{ opacity: 0, transform: 'translate(60px,-26px)' }, { opacity: 1, offset: 0.3 }, { opacity: 0, transform: 'translate(-90px,39px)' }], { duration: 1100, easing: 'ease-out' }).finished.then(() => p.remove(), () => p.remove()); };
  const splash = (x: number, y: number) => { const f = make('path', { d: `M${x - 16} ${y}q4-26 26-24l12-9-1 14 4 11-13-4q-9 1-13 12z` }); f.style.transformBox = 'fill-box'; f.style.transformOrigin = '50% 100%'; $('.tr-fish').append(f); play((e, q) => { e.burst(q, 0.25, 0.05, 'bandpass', 900, 0.8, e.master, 0, 'white', 0.02); e.burst(q + 0.75, 0.45, 0.06, 'bandpass', 600, 0.7, e.master, 0, 'white', 0.02); }); f.animate([{ transform: 'translate(-24px,10px) rotate(-50deg) scale(.4)', opacity: 0 }, { transform: 'translate(0,-22px) rotate(0) scale(1.2)', opacity: 1, offset: 0.45 }, { transform: 'translate(28px,12px) rotate(60deg) scale(.4)', opacity: 0 }], { duration: 1000, easing: 'ease-in-out' }).finished.then(() => f.remove(), () => f.remove()); };
  let spin = 0; let turned = 0; const wheels = all('.tr-spin');
  const turnWheels = (dt: number) => { if (t.land !== 2) { spin = 0; return; } spin *= Math.exp(-dt / 2600); turned += (Math.min(dt, 100) / 1000) * (spin + (calm.matches ? 0 : 6)); wheels.forEach((w) => w.setAttribute('transform', `rotate(${turned.toFixed(1)} 262 236)`)); };
  function act(el: Element, quiet = false) {
    const body = el.querySelector('.body'); const what = el.getAttribute('data-out');
    if (what === 'window') { el.classList.toggle('on'); if (!quiet) play((e, q) => e.burst(q, 0.025, 0.05, 'bandpass', 1900, 3, e.master, 0)); }
    else if (what === 'sheep') { if (!quiet) baa(); move(body, [{ transform: 'none' }, { transform: 'translate(5px,-20px) rotate(-8deg)', offset: 0.4 }, { transform: 'translate(8px,0)', offset: 0.75 }, { transform: 'none' }], 760); }
    else if (what === 'fir') { el.classList.add('shed'); window.setTimeout(() => el.classList.remove('shed'), 20000); if (!quiet) play((e, q) => e.burst(q, 0.5, 0.06, 'lowpass', 900, 0.7, e.master, 0, 'pink', 0.05)); move(body, [{ transform: 'none' }, { transform: 'translateX(3px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 420); if (Math.random() < 0.3) { const q = el.getBoundingClientRect(); const p = toScene(scene, q.left + q.width / 2, q.top); owl(p.x, p.y); } }
    else if (what === 'deer') { if (!quiet) play((e, q) => [0, 0.32, 0.64].forEach((d) => e.burst(q + d, 0.07, 0.05, 'lowpass', 500, 1, e.master, 0))); move(body, [{ transform: 'none' }, { transform: 'translate(34px,-26px) rotate(-12deg)' }, { transform: 'translate(68px,0)' }, { transform: 'translate(102px,-24px) rotate(-10deg)' }, { transform: 'translate(136px,0)' }, { transform: 'translate(136px,0)', offset: 0.75 }, { transform: 'none' }], 4200); }
    else if (what === 'wheel') { spin = Math.min(320, spin + 150); kick(); if (!quiet) play((e, q) => [523.25, 659.25, 784, 1046.5].forEach((f, i) => e.tone(q + i * 0.11, f, 0.5, 0.02, e.master, 'triangle', 0.005))); }
    else if (what === 'clock') bell();
    else if (what === 'boat') { if (!quiet) horn(); move(body, [{ transform: 'none' }, { transform: 'translateY(-5px) rotate(-7deg)' }, { transform: 'translateY(2px) rotate(6deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], 1700); }
    else if (what === 'lighthouse') { el.classList.add('bright'); window.setTimeout(() => el.classList.remove('bright'), 3200); if (!quiet) horn(); }
    else if (what === 'cat') { if (!quiet) play((e, q) => { for (let i = 0; i < 6; i++) e.tone(q + i * 0.05, 620 + [0, 90, 130, 100, 40, -40][i], 0.08, 0.025, e.master, 'triangle', 0.01); }); move(body, [{ transform: 'none' }, { transform: 'translateY(-16px) scaleY(1.08)', offset: 0.35 }, { transform: 'none', offset: 0.7 }, { transform: 'none' }], 700); }
  }
  // A tap on the glass goes to whatever is behind it; empty sky gives a shooting star, open sea a fish.
  press($('[data-train="glass"]'), (ev) => {
    const m = ev instanceof MouseEvent && ev.clientX ? ev : null;
    if (t.tunnel && t.tunnel.x < 200 && t.tunnel.x > -400) { toot(0.25); return; }
    if (!m) { const some = all('.tr-land.on .tr-out').filter((e) => { const q = e.getBoundingClientRect(), g = $('.tr-fog').getBoundingClientRect(); return q.left > g.left && q.right < g.right; }); if (some.length) act(some[Math.floor(Math.random() * some.length)]); else star(520, 140); return; }
    const hit = document.elementsFromPoint(m.clientX, m.clientY).map((e) => e.closest('.tr-out')).find((e) => e && getComputedStyle(e).visibility !== 'hidden'); if (hit) { act(hit); return; }
    const p = toScene(scene, m.clientX, m.clientY); if (t.land === 3 && p.y > 228) splash(p.x, p.y); else if (p.y < 225) star(p.x, p.y);
  });

  // ---------- The orange ----------
  const fruit = $('[data-train="orange"]'), peel = fruit.querySelector('.turn')!; let ball: Ball = { x: 330, y: FLOOR, vx: 0, vy: 0, turn: 0 }; let held = false; let grip = { x: 0, y: 0 };
  const paintFruit = () => { fruit.style.transform = `translate(${ball.x.toFixed(1)}px,${ball.y.toFixed(1)}px)`; peel.setAttribute('transform', `rotate(${ball.turn.toFixed(0)})`); };
  const thud = (v: number) => play((e, q) => e.burst(q, 0.07, clamp(v / 900, 0.02, 0.12), 'lowpass', 340, 1, e.master, 0));
  const rollOrange = (dt: number, push: number) => { if (held) return; const v = ball.vy; for (let left = Math.min(dt, 100); left > 0; left -= 16) ball = roll(ball, Math.min(16, left), push, 122, phone.matches ? 750 : 936); if (v > 100 && ball.vy <= 0) thud(v); paintFruit(); };
  onDrag(fruit, {
    start: (p) => { held = true; grip = { x: ball.x - p.x, y: ball.y - p.y }; }, move: (p) => { ball = { ...ball, x: clamp(p.x + grip.x, 122, 936), y: clamp(p.y + grip.y, 80, FLOOR), vx: 0, vy: 0 }; paintFruit(); },
    end: (_, v) => { held = false; ball = { ...ball, vx: clamp(v.x * 1000, -1100, 1100), vy: clamp(v.y * 1000, -1100, 700) }; kick(); },
  });
  press(fruit, () => { ball = { ...ball, vx: ball.x < 434 ? 260 : -260, vy: -260 }; kick(); }); paintFruit();
  const halt = () => { clearTimeout(waiting); clearTimeout(back); hush(); hang(0); held = false; throttle = 0; lastOn = false; const land = t.tunnel?.to ?? t.land; t = { ...start(), land }; paintLever(); paint(); };
  paintLever(); paint(); watch();

  // ---------- Blind ----------
  const blind = $('[data-train="blind"]'), sheet = $<SVGRectElement>('.tr-blindcloth'), foot = $('.tr-blindfoot'); const DOWN = 208; let y = 0; let run = 0;
  const drape = () => { sheet.setAttribute('height', String(y + 14)); foot.setAttribute('transform', `translate(0 ${y.toFixed(1)})`); blind.setAttribute('aria-label', y > DOWN / 2 ? 'Put the blind up' : 'Pull the blind down'); };
  const whirr = (n = 5) => play((e, t) => { for (let i = 0; i < n; i++) e.burst(t + i * 0.055, 0.03, 0.03, 'bandpass', 900 + i * 60, 2, e.master, 0); });
  const pullTo = (to: number) => { const me = ++run, from = y, t0 = performance.now(), ms = calm.matches ? 0 : 900; const f = (t: number) => { if (me !== run) return; const k = ms ? clamp((t - t0) / ms, 0, 1) : 1; y = from + (to - from) * (1 - (1 - k) ** 3); drape(); if (k < 1) requestAnimationFrame(f); }; f(t0); };
  let grab = 0, ticked = 0;
  onDrag(blind, { start: (p) => { run++; grab = y - p.y; ticked = y; }, move: (p) => { y = clamp(p.y + grab, 0, DOWN); drape(); if (Math.abs(y - ticked) > 22) { ticked = y; whirr(1); } }, end: () => { if (y < 24) pullTo(0); else if (y > DOWN - 24) pullTo(DOWN); } });
  press(blind, () => { whirr(8); pullTo(y > DOWN / 2 ? 0 : DOWN); }); drape();

  // ---------- A pack of cards: pairs, face down ----------
  const ART = [
    '<path d="M46 22a22 22 0 1 0 16 36a18 18 0 1 1-16-36z" fill="#c9973f"/>', '<path d="M40 14L22 44h9L18 66h18v10h8V66h18L49 44h9z" fill="#4a4a78"/>', '<path d="M18 44L40 24l22 20v30H18z" fill="#7a3446"/><path d="M34 54h12v20H34z" fill="#efc98a"/>',
    '<path d="M22 30h36l-5 42H27z" fill="#a8502c"/><path d="M20 26h40" stroke="#8a6a3a" stroke-width="5" stroke-linecap="round"/>', '<path d="M40 44v30M40 62h11M40 73h11" stroke="#8a6a3a" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="40" cy="32" r="12" stroke="#8a6a3a" stroke-width="6" fill="none"/>', '<path d="M14 50c12-20 30-20 38-8l14-4-10 12c-4 16-20 20-32 16l-12 6 6-12z" fill="#3e4a6a"/><path d="M28 50c8-4 16-2 20 4-8 6-16 4-20-4z" fill="#8a94b4"/>',
  ];
  let cards = deal(); let up = new Set<number>();
  const flick = () => play((e, t) => { e.burst(t, 0.05, 0.06, 'highpass', 2200, 0.8, e.master, 0, 'white', 0.004); e.burst(t + 0.05, 0.03, 0.05, 'bandpass', 700, 1.2, e.master, 0); });
  press($('[data-train="cards"]'), () => { if (up.size === cards.length) { cards = deal(); up = new Set(); } openSheet((c) => {
    c.classList.add('tr-table'); const grid = document.createElement('div'); grid.className = 'tr-grid'; grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', 'Pairs. Turn over two cards; matching ones stay up.');
    const acts = document.createElement('div'); acts.className = 'acts'; const button = (t: string, go: () => void, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = cls; b.onclick = go; acts.append(b); return b; };
    let open: number[] = []; let busy = 0; let els: HTMLButtonElement[] = [];
    const show = (i: number, face: boolean) => { els[i].classList.toggle('up', face); els[i].setAttribute('aria-label', `Card ${i + 1}, ${face ? FACES[cards[i]] : 'face down'}`); };
    const back = () => { clearTimeout(busy); busy = 0; open.forEach((i) => show(i, false)); open = []; };
    const lay = () => { clearTimeout(busy); busy = 0; open = []; grid.classList.toggle('whole', up.size === cards.length); els = cards.map((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tr-card'; b.innerHTML = `<span class="back"></span><span class="face"><svg viewBox="0 0 80 88" aria-hidden="true">${ART[f]}</svg></span>`; b.onclick = () => turn(i); return b; }); grid.replaceChildren(...els); els.forEach((_, i) => show(i, up.has(i))); };
    const turn = (i: number) => {
      if (up.has(i)) return; if (busy) back(); if (open.includes(i)) return; // tapping on turns the last two back at once
      flick(); show(i, true); open.push(i); if (open.length < 2) return; const [a, b] = open;
      if (cards[a] === cards[b]) { up.add(a); up.add(b); open = []; play((e, t) => { e.tone(t + 0.15, 523.25, 1.2, 0.025, e.master, 'sine', 0.01); e.tone(t + 0.27, 784, 1.4, 0.022, e.master, 'sine', 0.01); }); if (up.size === cards.length) grid.classList.add('whole'); }
      else busy = window.setTimeout(back, 1700);
    };
    button('Deal again', () => { cards = deal(); up = new Set(); lay(); flick(); }); button('Put them away', closeSheet, 'main'); lay(); c.append(grid, acts);
  }, true); });

  // ---------- Lying down ----------
  const { rise } = initSeat({
    room, id: 'train', scene, chair: $('[data-train="berth"]'), press,
    whole: () => (phone.matches ? [104, 0, 664, 540] : [0, 0, 960, 540]), near: () => (phone.matches ? [302, 64, 356, 289.5] : [258, 66, 444, 249.75]),
    onSit: () => play((e, t) => e.burst(t, 0.5, 0.045, 'lowpass', 480, 0.8, e.master, -0.3, 'pink', 0.15)),
  });
  return { leave() { halt(); rise(0); } };
}
