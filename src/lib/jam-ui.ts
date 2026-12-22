// The "Play along" panel at Night Owl: picking up an instrument, playing it by touch, mouse or keyboard,
// the memory game, and looping what you just played.
// What is kept on the device: the longest phrase copied, the last tune and instrument (pw-jam).
import type { Engine } from './calm-audio';
import { Band } from './jam-band';
import { TUNES, INSTRUMENTS, Copycat, decode, encode, homeNotes, noteName, pretty, SHIFT, type Inst } from '../data/jam';

export type JamHost = {
  engine: () => Promise<Engine>;
  /** The room's clock in milliseconds, the same for everyone. */
  now: () => number;
  /** Tell the room about a note. */
  send: (v: number) => void;
  /** Someone picked up an instrument, or put it down (null). */
  moved: (inst: Inst | null) => void;
  /** An instrument in the painting just sounded. */
  sounded: (inst: Inst, mine: boolean) => void;
  reduced: boolean;
};

const PLAY: Record<Inst, string> = {
  piano: 'Every key fits. Gold marks the chord.',
  bass: 'Pluck a string. Pale notes are the chord.',
  sax: 'Hold and slide. Pale marks are the chord.',
  brushes: 'Stir the drum, tap it, or tap the cymbal.',
};
const KEY = 'pw-jam';

export class Jam {
  isOpen = false;
  inst: Inst = 'piano';
  tune = 0;
  private band?: Band;
  private $ = (id: string) => document.getElementById(`jam-${id}`)!;
  private root = document.getElementById('jam')!;
  private keys = [...this.$('keys').querySelectorAll<HTMLButtonElement>('button')];
  private tabs = [...this.root.querySelectorAll<HTMLButtonElement>('[data-i]')];
  private game: Copycat | null = null;
  private listening = false; // the band is playing the phrase, so keys wait their turn
  private timers: number[] = [];
  private bar = -1;
  private saved: { best?: number; tune?: number; inst?: Inst } = {};
  private lastSent = 0;
  private from: HTMLElement | null = null;

  constructor(private host: JamHost) {
    try { this.saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
    if (TUNES[this.saved.tune ?? -1]) this.tune = this.saved.tune!;
    this.tabs.forEach((b) => b.addEventListener('click', () => { this.stopGame(); this.take(b.dataset.i as Inst); }));
    this.$('next').addEventListener('click', () => { this.tune = (this.tune + 1) % TUNES.length; this.stopGame(); this.band?.loops.clear(); this.start(); });
    this.$('leave').addEventListener('click', () => this.close());
    this.$('copy').addEventListener('click', () => (this.game ? this.stopGame(true) : this.startGame()));
    this.$('keep').addEventListener('click', () => this.keep());
    this.bindKeys(); this.bindDrum();
  }
  private store() { this.saved.tune = this.tune; this.saved.inst = this.inst; try { localStorage.setItem(KEY, JSON.stringify(this.saved)); } catch {} }

  // ---------- Sitting down and leaving ----------
  async open(inst: Inst = this.saved.inst && INSTRUMENTS.includes(this.saved.inst) ? this.saved.inst : 'piano') {
    if (!this.isOpen) this.from = document.activeElement as HTMLElement | null;
    this.isOpen = true; this.root.hidden = false; this.take(inst); this.paintTune();
    this.tabs.find((b) => b.dataset.i === inst)?.focus({ preventScroll: true });
    this.say('The band is setting up.');
    try {
      const e = await this.host.engine();
      this.band ??= this.makeBand(e); await this.band.load();
    } catch { this.say('The instruments did not load. Check your connection, then try again.'); return; }
    if (!this.isOpen) return;
    this.start();
  }
  private makeBand(e: Engine) {
    const b = new Band(e);
    b.onBeat = (bar, beat) => { if (beat === 0 || bar !== this.bar) this.showBar(bar); };
    b.onNote = (inst) => this.host.sounded(inst, false);
    return b;
  }
  close() {
    if (!this.isOpen) return;
    this.isOpen = false; this.stopGame(); this.band?.stop(); this.band?.loops.clear(); this.root.hidden = true; this.host.moved(null);
    this.from?.focus?.({ preventScroll: true });
  }
  private start() { this.paintTune(); this.store(); this.band?.take(this.inst); this.band?.play(TUNES[this.tune], this.host.now()); this.say(PLAY[this.inst]); this.marks(); }
  take(inst: Inst) {
    this.inst = inst; this.release();
    this.tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.i === inst)));
    const drum = inst === 'brushes'; this.$('keys').hidden = drum; this.$('drum').hidden = !drum;
    if (!drum) this.$('keys').dataset.kind = inst; else this.sizeDrum();
    this.band?.take(inst); this.paintNotes(); this.marks(); this.store();
    if (this.band?.on) this.say(PLAY[inst]);
    this.host.moved(inst);
  }
  private say(t: string) { this.$('say').textContent = t; }

  // ---------- What it shows ----------
  private paintTune() {
    const t = TUNES[this.tune];
    this.$('name').textContent = t.name; this.$('kind').textContent = t.kind;
    const f = this.$('form'); f.style.setProperty('--bars', String(t.form.length));
    f.replaceChildren(...t.form.map((c) => { const li = document.createElement('li'); li.textContent = pretty(c).replace('maj7', '△').replace('9sus', 'sus'); return li; }));
    this.bar = -1; this.paintNotes();
  }
  private paintNotes() {
    const t = TUNES[this.tune];
    this.keys.forEach((b, n) => { const name = noteName(t.notes[n]); b.style.setProperty('--n', String(n)); b.querySelector('span')!.textContent = name; b.setAttribute('aria-label', `${name}${Math.floor((t.notes[n] + SHIFT[this.inst]) / 12) - 1}`); });
    this.homes(this.bar < 0 ? 0 : this.bar);
  }
  private homes(bar: number) { const t = TUNES[this.tune]; const h = homeNotes(t, t.form[bar]); this.keys.forEach((b, n) => b.classList.toggle('home', h.includes(n))); }
  private showBar(bar: number) { this.bar = bar; [...this.$('form').children].forEach((li, i) => li.classList.toggle('now', i === bar)); this.homes(bar); }
  /** Which instruments are looping, on their tabs and on the loop button. */
  private marks() {
    const l = this.band?.loops; this.tabs.forEach((b) => b.classList.toggle('looped', !!l?.has(b.dataset.i as Inst)));
    const has = !!l?.has(this.inst); this.$('keep').textContent = has ? 'Stop my loop' : 'Loop that'; this.$('keep').classList.toggle('held', has);
  }
  private flash(n: number, ms = 220) { const b = this.keys[n]; if (!b) return; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); clearTimeout(this.lit.get(n)); this.lit.set(n, window.setTimeout(() => b.classList.remove('hit'), ms)); }
  private lit = new Map<number, number>();

  // ---------- Playing ----------
  private share(n: number) {
    this.host.sounded(this.inst, true);
    const t = performance.now(); if (t - this.lastSent < 120) return; this.lastSent = t;
    this.host.send(encode(this.tune, INSTRUMENTS.indexOf(this.inst), n));
  }
  /** One note from start to finish (keyboard, screen reader, or the piano and bass). */
  private hit(n: number, dur = 0.7) {
    if (!this.band?.on || this.listening) return;
    if (this.inst === 'brushes') { this.band.note('brushes', n); this.band.heard('brushes', n); this.splash(n); this.share(n); return; }
    this.band.note(this.inst, n, { dur }); this.band.heard(this.inst, n, dur);
    this.flash(n, this.inst === 'bass' ? 560 : 220); this.share(n); this.answer(n);
  }
  /** A note from someone else in the room: only if we are on the same tune, and nudged onto the beat. */
  remote(v: number) {
    const { tune, inst, n } = decode(v); const name = INSTRUMENTS[inst];
    if (!this.isOpen || !this.band?.on || tune !== this.tune || !name || n > (name === 'brushes' ? 2 : 7)) return;
    this.band.note(name, n, { late: true, vel: 0.7 }); this.host.sounded(name, false);
  }

  private down = new Map<number, number>(); // which finger is on which note
  private held?: { n: number; note: { dur: number }; at: number };
  private bindKeys() {
    const box = this.$('keys');
    const under = (e: PointerEvent) => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLButtonElement>('#jam-keys button'); return b ? Number(b.dataset.n) : -1; };
    const breath = (e: PointerEvent, n: number) => { const r = this.keys[n].getBoundingClientRect(); return 0.55 + 0.6 * Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height)); };
    const press = (e: PointerEvent, n: number) => {
      if (this.inst !== 'sax') { this.hit(n); return; }
      if (!this.band?.on || this.listening) return;
      this.endHeld(); this.band.breathOn(n, breath(e, n)); this.keys[n].classList.add('hit');
      this.held = { n, note: this.band.heard('sax', n, 0.4), at: performance.now() }; this.share(n); this.answer(n);
    };
    box.addEventListener('pointerdown', (e) => {
      const n = under(e); if (n < 0 || (e.pointerType === 'mouse' && e.button)) return;
      if (this.inst === 'sax' && this.down.size) return; // one breath, one note
      e.preventDefault(); this.keys[n].focus({ preventScroll: true }); this.down.set(e.pointerId, n); press(e, n);
    });
    addEventListener('pointermove', (e) => {
      if (!this.down.has(e.pointerId)) return; const n = under(e); if (n < 0) return;
      if (n !== this.down.get(e.pointerId)) { this.down.set(e.pointerId, n); press(e, n); } else if (this.inst === 'sax') this.band?.breathLevel(breath(e, n));
    });
    const up = (e: PointerEvent) => { if (this.down.delete(e.pointerId) && !this.down.size) this.endHeld(true); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', () => this.release());
    // Enter, Space or a screen reader's press arrives as a click with no pointer behind it.
    box.addEventListener('click', (e) => { if (e.detail === 0) { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button'); if (b) this.hit(Number(b.dataset.n)); } });
    addEventListener('keydown', (e) => {
      if (!this.isOpen || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') { this.close(); return; }
      const n = Number(e.key) - 1; if (n >= 0 && n < (this.inst === 'brushes' ? 3 : 8)) this.hit(n);
    });
  }
  private endHeld(stop = false) {
    const h = this.held; if (!h) return; this.held = undefined;
    h.note.dur = Math.min(3, (performance.now() - h.at) / 1000); this.keys[h.n].classList.remove('hit'); if (stop) this.band?.breathOff();
  }
  private release() { this.down.clear(); this.endHeld(true); this.band?.stirring(0); }

  // ---------- Brushes: a drum skin you stir ----------
  private skin = document.getElementById('jam-skin') as HTMLCanvasElement;
  private trail: { x: number; y: number; at: number; gap: boolean }[] = [];
  private rings: { x: number; y: number; at: number }[] = [];
  private raf = 0;
  private drumBox() { const w = this.skin.clientWidth; const h = this.skin.clientHeight; return { w, h, drum: { x: w * 0.4, y: h * 0.54, rx: Math.min(w * 0.34, 190), ry: h * 0.42 }, cym: { x: w * 0.85, y: h * 0.36, rx: Math.min(w * 0.13, 76), ry: h * 0.17 } }; }
  private sizeDrum() { const d = Math.min(2, devicePixelRatio || 1); requestAnimationFrame(() => { this.skin.width = this.skin.clientWidth * d; this.skin.height = this.skin.clientHeight * d; this.drawDrum(); }); }
  private bindDrum() {
    let id = -1; let last = { x: 0, y: 0, t: 0 }; let went = 0; let quiet = 0;
    const at = (e: PointerEvent) => { const r = this.skin.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
    this.skin.addEventListener('pointerdown', (e) => {
      if (!this.band?.on) return; const p = at(e); const { cym } = this.drumBox();
      if (Math.abs(p.x - cym.x) < cym.rx * 1.25 && Math.abs(p.y - cym.y) < cym.ry * 2.2) { this.hit(2); return; }
      id = e.pointerId; this.skin.setPointerCapture(id); last = p; went = 0; this.trail.push({ ...p, at: p.t, gap: true }); this.draw();
    });
    this.skin.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return; const p = at(e); const d = Math.hypot(p.x - last.x, p.y - last.y); const dt = Math.max(8, p.t - last.t);
      this.band?.stirring(d / dt / 0.9); clearTimeout(quiet); quiet = window.setTimeout(() => this.band?.stirring(0), 90);
      if (went < 160 && went + d >= 160) this.share(0); went += d; if (went > 480) { went = 0; this.band?.heard('brushes', 0); }
      this.trail.push({ ...p, at: p.t, gap: false }); last = p; this.draw();
    });
    const end = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; this.band?.stirring(0); if (went < 8) this.hit(1); else if (went > 120) this.band?.heard('brushes', 0); };
    this.skin.addEventListener('pointerup', end); this.skin.addEventListener('pointercancel', end);
    this.root.querySelectorAll<HTMLButtonElement>('[data-h]').forEach((b) => b.addEventListener('click', () => this.hit(Number(b.dataset.h))));
    addEventListener('resize', () => { if (this.isOpen && this.inst === 'brushes') this.sizeDrum(); });
  }
  private splash(n: number) { const { drum, cym } = this.drumBox(); this.rings.push({ ...(n === 2 ? cym : drum), at: performance.now() }); this.draw(); }
  private draw() { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.drawDrum(); if (this.trail.length || this.rings.length) this.draw(); }); }
  private drawDrum() {
    const g = this.skin.getContext('2d')!; const d = Math.min(2, devicePixelRatio || 1); const { w, h, drum, cym } = this.drumBox(); const now = performance.now();
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const oval = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    oval(drum.x, drum.y + 7, drum.rx, drum.ry, '#4a1c22'); oval(drum.x, drum.y, drum.rx, drum.ry, '#a89270'); oval(drum.x, drum.y, drum.rx - 6, drum.ry - 5, '#efe4cc');
    oval(cym.x, cym.y, cym.rx, cym.ry, '#b8873a'); g.strokeStyle = 'rgba(70,44,14,.4)'; g.lineWidth = 1; for (const k of [0.75, 0.5]) { g.beginPath(); g.ellipse(cym.x, cym.y, cym.rx * k, cym.ry * k, 0, 0, 7); g.stroke(); } oval(cym.x, cym.y - 1, cym.rx * 0.24, cym.ry * 0.34, '#d9aa5a');
    // The path your brush took, fading like a mark in dust.
    this.trail = this.trail.filter((p) => now - p.at < 900); this.rings = this.rings.filter((r) => now - r.at < 500);
    g.save(); g.beginPath(); g.ellipse(drum.x, drum.y, drum.rx - 6, drum.ry - 5, 0, 0, 7); g.clip(); g.lineCap = 'round'; g.strokeStyle = '#6b4a30';
    for (let i = 1; i < this.trail.length; i++) { const a = this.trail[i - 1]; const b = this.trail[i]; if (b.gap) continue; g.globalAlpha = (1 - (now - b.at) / 900) * 0.4; for (let k = -2; k <= 2; k++) { g.lineWidth = 1.6; g.beginPath(); g.moveTo(a.x + k * 4, a.y + k * 1.4); g.lineTo(b.x + k * 4, b.y + k * 1.4); g.stroke(); } }
    g.restore();
    for (const r of this.rings) { const q = this.host.reduced ? 0.4 : (now - r.at) / 500; const cy = r.x === cym.x; g.globalAlpha = 1 - (now - r.at) / 500; g.strokeStyle = cy ? '#ffe2a4' : '#a8700c'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(r.x, r.y, (cy ? cym.rx : drum.rx) * (0.25 + q * 0.65), (cy ? cym.ry : drum.ry) * (0.25 + q * 0.65), 0, 0, 7); g.stroke(); }
    g.globalAlpha = 1;
  }

  // ---------- Loop that ----------
  private keep() {
    const b = this.band; if (!b?.on) return;
    if (b.loops.delete(this.inst)) { this.marks(); this.say('Loop off.'); return; }
    this.release();
    this.say(b.keep(this.inst) ? 'Looping your last four bars. Now pick up another instrument.' : 'Play a little first, then tap Loop that.'); this.marks();
  }

  // ---------- Memory game ----------
  private later(fn: () => void, ms: number) { this.timers.push(window.setTimeout(fn, ms)); }
  private startGame() {
    if (!this.band?.on) return;
    if (this.inst === 'brushes') this.take('piano');
    this.game = new Copycat(); this.$('copy').setAttribute('aria-pressed', 'true'); this.$('copy').textContent = 'Stop'; this.demo('Listen.');
  }
  stopGame(say = false) {
    this.timers.forEach(clearTimeout); this.timers = []; this.listening = false;
    if (!this.game) return;
    this.game = null; this.$('copy').setAttribute('aria-pressed', 'false'); this.$('copy').textContent = 'Memory game';
    if (say) this.say(PLAY[this.inst]);
  }
  /** The band plays the phrase, one note a beat, lighting each key as it sounds. */
  private demo(word: string, wait = 700) {
    const g = this.game!; const b = this.band!; const step = Math.max(480, Math.min(720, 60000 / TUNES[this.tune].bpm));
    this.release(); this.listening = true; this.say(word);
    g.phrase.forEach((n, i) => this.later(() => { b.note(this.inst, n, { dur: step / 1000 * 0.85 }); this.flash(n, step * 0.7); }, wait + i * step));
    this.later(() => { this.listening = false; this.say(`Your turn: ${g.phrase.length} notes, no rush.`); }, wait + g.phrase.length * step);
  }
  private answer(n: number) {
    const g = this.game; if (!g) return;
    const len = g.phrase.length; const r = g.play(n);
    if (r === 'more') return;
    if (r === 'grew' || r === 'done') { if (len > (this.saved.best || 0)) { this.saved.best = len; this.store(); } }
    if (r === 'done') { this.stopGame(); this.say('All eight notes, from memory. That is a whole tune.'); return; }
    this.listening = true;
    this.demo(r === 'grew' ? 'You have it. One more note.' : r === 'again' ? 'Close. Listen once more.' : 'Here is a shorter one.', 1100);
  }
}
