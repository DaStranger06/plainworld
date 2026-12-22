// Night train (/calm/): the ride itself, a station to stop at, a blind to pull down, a pack of cards, a berth
// to lie down on. No scores and no clock. The sums live in train.ts, the drawing in Train.astro.
import type { Engine, SoundId } from './calm-audio';
import { onDrag } from './calm-drag';
import { initSeat, phone } from './calm-seat';
import { BRAKING, deal, FACES, ride, STOPS, type Ride } from './train';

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

  // ---------- The ride: the land eases in and out of motion instead of jumping ----------
  const LAYERS: [string, number, number][] = [['.tr-layer.far', 480, 45000], ['.tr-layer.mid', 460, 16000], ['.tr-layer.near', 230, 1600]];
  const land = LAYERS.map(([q, w, duration]) => { const a = $(q).animate([{ transform: 'translateX(0)' }, { transform: `translateX(-${w}px)` }], { duration, iterations: Infinity }); a.pause(); return a; });
  let r: Ride = { rate: 0, at: 0, state: 'none' }; let raf = 0; let last = 0; let wanted = false; let resume = true; let waiting = 0; let settled = false; let next = 0;
  const station = $('.tr-station'), sign = $<SVGTextElement>('.tr-sign'), dot = $('.tr-here');
  const paintRide = () => {
    land.forEach((a) => { if (r.rate && !calm.matches) { a.playbackRate = r.rate; if (a.playState !== 'running') a.play(); } else a.pause(); });
    station.style.visibility = r.state === 'none' ? 'hidden' : 'visible'; station.style.transform = `translateX(${calm.matches ? 0 : r.at.toFixed(1)}px)`;
  };
  const arrive = async () => {
    settled = false; const name = STOPS[next].name; chip(name, 5000); play((e, t) => { e.burst(t, 1.3, 0.035, 'highpass', 3200, 0.5, e.master, -0.2, 'white', 0.1); e.tone(t + 1.1, 659.25, 1.6, 0.03, e.master, 'sine', 0.01); e.tone(t + 1.55, 523.25, 2, 0.03, e.master, 'sine', 0.01); });
    resume = has('train'); if (resume) await sound('train', false); settled = true;
    clearTimeout(waiting); waiting = window.setTimeout(() => { if (r.state !== 'here' || !here()) return; if (resume) sound('train', true); else { r = { rate: 0, at: 0, state: 'none' }; paintRide(); } }, 14000);
  };
  const step = (t: number) => {
    raf = 0; if (!here()) return; const dt = last ? t - last : 16; last = t; const on = room.classList.contains('on-train');
    if (wanted && r.state === 'none' && r.rate === 1) { wanted = false; r = { rate: 1, at: BRAKING, state: 'coming' }; dot.style.transform = `translate(${STOPS[next].x}px,${STOPS[next].y}px)`; sign.textContent = STOPS[next].name; }
    if (r.state === 'here' && on && settled) { clearTimeout(waiting); next = (next + 1) % STOPS.length; r = { ...r, state: 'leaving' }; play((e, q) => { e.tone(q, 1980, 0.28, 0.014, e.master, 'sine', 0.03); e.tone(q, 2090, 0.28, 0.010, e.master, 'sine', 0.03); }); }
    const was = r.state; r = ride(r, dt, on); paintRide(); if (was === 'coming' && r.state === 'here') arrive();
    const steady = r.state === 'here' || (r.state === 'none' && !wanted && r.rate === (on ? 1 : 0)); if (!steady) raf = requestAnimationFrame(step); else last = 0;
  };
  const kick = () => { if (!raf && here()) { last = 0; raf = requestAnimationFrame(step); } };
  const halt = () => { clearTimeout(waiting); wanted = false; r = { rate: 0, at: 0, state: 'none' }; paintRide(); };
  new MutationObserver(kick).observe(room, { attributes: true, attributeFilter: ['class', 'data-room'] });
  paintRide();
  press($('[data-train="map"]'), async () => {
    if (wanted || r.state !== 'none') { chip(STOPS[next].name, 2500); return; }
    wanted = true; chip(`Next stop, ${STOPS[next].name}`, 4000); if (!has('train')) await sound('train', true); kick();
  });

  // ---------- Blind ----------
  const blind = $('[data-train="blind"]'), sheet = $<SVGRectElement>('.tr-blindcloth'), foot = $('.tr-blindfoot'); const DOWN = 208; let y = 0; let run = 0;
  const hang = () => { sheet.setAttribute('height', String(y + 14)); foot.setAttribute('transform', `translate(0 ${y.toFixed(1)})`); blind.setAttribute('aria-label', y > DOWN / 2 ? 'Put the blind up' : 'Pull the blind down'); };
  const whirr = (n = 5) => play((e, t) => { for (let i = 0; i < n; i++) e.burst(t + i * 0.055, 0.03, 0.03, 'bandpass', 900 + i * 60, 2, e.master, 0); });
  const pullTo = (to: number) => { const me = ++run, from = y, t0 = performance.now(), ms = calm.matches ? 0 : 900; const f = (t: number) => { if (me !== run) return; const k = ms ? clamp((t - t0) / ms, 0, 1) : 1; y = from + (to - from) * (1 - (1 - k) ** 3); hang(); if (k < 1) requestAnimationFrame(f); }; f(t0); };
  let grab = 0, ticked = 0;
  onDrag(blind, { start: (p) => { run++; grab = y - p.y; ticked = y; }, move: (p) => { y = clamp(p.y + grab, 0, DOWN); hang(); if (Math.abs(y - ticked) > 22) { ticked = y; whirr(1); } }, end: () => { if (y < 24) pullTo(0); else if (y > DOWN - 24) pullTo(DOWN); } });
  press(blind, () => { whirr(8); pullTo(y > DOWN / 2 ? 0 : DOWN); }); hang();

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
    whole: () => (phone.matches ? [104, 0, 810, 540] : [0, 0, 960, 540]), near: () => (phone.matches ? [296, 76, 372, 248] : [258, 66, 444, 249.75]),
    onSit: () => play((e, t) => e.burst(t, 0.5, 0.045, 'lowpass', 480, 0.8, e.master, -0.3, 'pink', 0.15)),
  });
  return { leave() { halt(); rise(0); } };
}
