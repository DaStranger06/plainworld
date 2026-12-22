// The band behind "Play along" at Night Owl. It plays one of the four tunes in src/data/jam.ts on real
// instrument samples and leaves out whichever instrument the visitor has picked up. Beats are worked out
// from the room's shared clock, so everyone playing the same tune is on the same bar.
import type { Engine } from './calm-audio';
import { TUNES, SHIFT, chord, lengthOf, type Inst, type Tune } from '../data/jam';

export type Played = { at: number; n: number; dur: number };
/** A kept loop is four bars long. */
export const LOOP = 16;
/** Brings the band up to about the loudness of the records (measured in a browser). */
const LEVEL = 2.4;

export class Band {
  tune: Tune = TUNES[0];
  on = false;
  /** The instrument the visitor holds: the band leaves its chair empty. */
  mine: Inst = 'piano';
  loops = new Map<Inst, Played[]>();
  onBeat?: (bar: number, beat: number) => void;
  onNote?: (inst: Inst) => void;
  private e: Engine;
  private out: GainNode;
  private bus: Record<Inst, GainNode>;
  private origin = 0; // when beat 0 was, in audio time
  private next = 0; // the next beat to schedule
  private timer = 0;
  private log: { inst: Inst; beat: number; n: number; dur: number }[] = [];
  private voicing = [60, 64, 67];
  private stir?: GainNode;

  constructor(e: Engine) {
    this.e = e;
    this.out = e.gain(0); this.out.connect(e.master); this.out.connect(e.gain(0.35)).connect(e.verbIn);
    const bus = () => { const g = e.gain(1); g.connect(this.out); return g; };
    this.bus = { piano: bus(), bass: bus(), sax: bus(), brushes: bus() };
  }
  // The same note lists as calm-audio.ts, so the Hideout's samples are shared, not loaded twice.
  private get piano() { return this.e.sampler('piano', 'C2 Ds2 Fs2 A2 C3 Ds3 Fs3 A3 C4 Ds4 Fs4 A4 C5 Ds5 Fs5 A5 C6 Ds6 Fs6 A6 C7', 1); }
  private get upright() { return this.e.sampler('bass', 'G1 As1 C2 D2 E2 Fs2 Gs2 A2 Cs3 E3 Gs3 B3', 0.22); }
  private get saxophone() { return this.e.sampler('sax', 'Cs3 E3 G3 B3 D4 Fs4 A4', 0.5); }
  load() { return Promise.all([this.piano.ready, this.upright.ready, this.saxophone.ready]); }

  private get spb() { return 60 / this.tune.bpm; }
  private get swing() { return this.tune.feel === 'bossa' ? 0.5 : 0.64; }
  private get ctx() { return this.e.ctx; }

  /** Start (or change) the tune. `roomNow` is the room's clock in milliseconds. */
  play(tune: Tune, roomNow: number) {
    this.tune = tune;
    const len = lengthOf(tune); const t = this.ctx.currentTime;
    this.origin = t - ((roomNow / 1000) % len);
    this.next = Math.ceil((t + 0.12 - this.origin) / this.spb);
    this.log = [];
    this.out.gain.cancelScheduledValues(t); this.out.gain.setValueAtTime(this.out.gain.value, t); this.out.gain.linearRampToValueAtTime(LEVEL, t + 1.2);
    this.on = true;
    if (!this.timer) this.timer = window.setInterval(() => this.tick(), 60);
  }
  stop() {
    if (!this.on) return;
    this.on = false; clearInterval(this.timer); this.timer = 0;
    const t = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(t); this.out.gain.setValueAtTime(this.out.gain.value, t); this.out.gain.linearRampToValueAtTime(0, t + 0.6);
    this.stirring(0); this.breathOff();
  }
  take(inst: Inst) {
    this.mine = inst; const t = this.ctx.currentTime;
    // The piano keeps its left hand when you take over the right, or the chords would vanish.
    for (const k of Object.keys(this.bus) as Inst[]) this.bus[k].gain.setTargetAtTime(k === inst ? (k === 'piano' ? 0.45 : 0) : 1, t, 0.12);
  }

  beatNow() { return (this.ctx.currentTime - this.origin) / this.spb; }
  /** The next eighth note, for notes that arrive late from someone else's phone. */
  private nextEighth() {
    const b = this.beatNow() + 0.04 / this.spb; const w = Math.floor(b);
    const at = b <= w + this.swing ? w + this.swing : w + 1;
    return this.origin + at * this.spb;
  }

  private tick() {
    const ahead = document.hidden ? 1.6 : 0.3;
    // A sleeping tab can fall behind: skip to now and do not play the missed bars in a rush.
    this.next = Math.max(this.next, Math.floor(this.beatNow()));
    while (this.origin + this.next * this.spb < this.ctx.currentTime + ahead) { this.beat(this.next, this.origin + this.next * this.spb); this.next++; }
  }

  private beat(b: number, t: number) {
    const { tune, spb } = this; const bars = tune.form.length;
    const bar = Math.floor(b / 4) % bars; const q = ((b % 4) + 4) % 4;
    const now = chord(tune.form[bar]); const then = chord(tune.form[(bar + 1) % bars]);
    const off = this.swing * spb; // where the second eighth of the beat falls
    const wait = Math.max(0, (t - this.ctx.currentTime) * 1000);
    // A beat already queued from the last tune must not light a bar the new one does not have.
    window.setTimeout(() => { if (this.on && this.tune === tune) this.onBeat?.(bar, q); }, wait);

    // Bass: walks to the next chord, or two notes a bar in the ballad, or the bossa heartbeat.
    const low = (pc: number) => 28 + ((pc + 8) % 12); // the octave from the bass's lowest string, E
    const root = low(now.root); const next = low(then.root);
    const bass = (at: number, m: number, d: number, v = 0.62) => { this.upright.play(this.chan, at, m, d, v, this.bus.bass, { release: 0.25 }); this.mark('bass', at); };
    if (tune.feel === 'bossa') {
      if (q === 0) bass(t, root, spb * 1.3); if (q === 1) bass(t + off, root + 7, spb * 0.5, 0.45); if (q === 2) bass(t, root + 7, spb * 1.3); if (q === 3) bass(t + off, next, spb * 0.45, 0.4);
    } else if (tune.feel === 'ballad') {
      if (q === 0) bass(t, root, spb * 1.8); if (q === 2) bass(t, root + 7, spb * 1.6, 0.52); if (q === 3 && bar % 2) bass(t + off, next + (next > root ? -1 : 1), spb * 0.3, 0.38);
    } else {
      const line = [root, root + now.steps[1], root + 7, next + (b % 8 < 4 ? 1 : -1)];
      bass(t, line[q], spb * 0.9); if (q === 1 && bar % 3 === 2) bass(t + off, root, spb * 0.25, 0.3);
    }

    // Piano: three notes above the root, moving as little as possible from chord to chord.
    const comp = (at: number, d: number, v: number) => { this.voice(now); this.voicing.forEach((m, i) => this.piano.play(this.chan, at + i * 0.012, m, d, v * (i === 2 ? 1 : 0.85), this.bus.piano, { release: 0.5 })); this.mark('piano', at); };
    if (tune.feel === 'ballad') { if (q === 0) comp(t, spb * 3.4, 0.2); if (q === 2 && bar % 2) comp(t + off, spb * 1.1, 0.13); }
    else if (tune.feel === 'bossa') { if (q === 0) comp(t, spb * 0.9, 0.2); if (q === 1) comp(t + off, spb * 0.6, 0.17); if (q === 3 && bar % 2 === 0) comp(t, spb * 0.9, 0.16); }
    else if (bar % 2 === 0) { if (q === 0) comp(t, spb * 1.2, 0.2); if (q === 1) comp(t + off, spb * 1.6, 0.17); }
    else { if (q === 1) comp(t + off, spb * 1.8, 0.18); }

    // Brushes: a stir across the skin on every beat, a tap on two and four, a little ride.
    const d = this.bus.brushes; const e = this.e;
    e.burst(t - 0.02, spb * 0.55, 0.05, 'bandpass', 2600, 0.6, d, q % 2 ? 0.25 : -0.25, 'pink', spb * 0.22);
    if (tune.feel === 'bossa') { if ([0, 3].includes(q)) this.tap(t, 0.05, d); if (q === 1) this.tap(t + off, 0.05, d); this.ride(t, 0.012, d); this.ride(t + off, 0.008, d); }
    else { if (q % 2) { this.tap(t, 0.075, d); this.ride(t + off, 0.011, d); } this.ride(t, 0.016, d); }
    if (q === 0) this.mark('brushes', t);

    // What the visitor kept goes round every four bars.
    const slot = ((b % LOOP) + LOOP) % LOOP;
    for (const [inst, notes] of this.loops) for (const p of notes) if (Math.floor(p.at) === slot) this.note(inst, p.n, { at: t + (p.at % 1 ? off : 0), dur: p.dur, vel: 0.75 });
  }
  private voice(c: ReturnType<typeof chord>) {
    // Drop the root (the bass has it): third, seventh and fifth or ninth, each at its nearest octave.
    const pcs = [c.steps[1], c.steps[3], c.steps[4] ?? c.steps[2]].map((s) => (c.root + s) % 12);
    this.voicing = this.voicing.map((was, i) => { let m = was - (((was - pcs[i]) % 12) + 12) % 12; if (was - m > 6) m += 12; while (m < 50) m += 12; while (m > 66) m -= 12; return m; }).sort((a, b) => a - b);
  }
  private tap(t: number, v: number, dest: AudioNode) { this.e.burst(t, 0.09, v, 'bandpass', 1700, 0.8, dest, 0, 'pink'); this.e.tone(t, 190, 0.07, v * 0.6, dest, 'triangle', 0.002); }
  private ride(t: number, v: number, dest: AudioNode) { this.e.burst(t, 0.28, v, 'bandpass', 7200, 1.6, dest, 0.3); [3140, 4270].forEach((f) => this.e.tone(t, f, 0.5, v * 0.16, dest)); }
  private get chan() { return this.e.fxChannel(); }
  private mark(inst: Inst, at: number) { if (inst !== this.mine) window.setTimeout(() => { if (this.on) this.onNote?.(inst); }, Math.max(0, (at - this.ctx.currentTime) * 1000)); }

  // ---------- The visitor's notes ----------
  /** Play one of the eight notes. Brushes: 0 is a stir, 1 a tap, 2 the cymbal. */
  note(inst: Inst, n: number, o: { at?: number; dur?: number; vel?: number; late?: boolean } = {}) {
    const t = Math.max(this.ctx.currentTime + 0.003, o.late ? this.nextEighth() : o.at ?? 0); const v = o.vel ?? 1; const dur = o.dur ?? 0.7;
    if (inst === 'brushes') {
      if (n === 0) this.e.burst(t, 0.4, 0.11 * v, 'bandpass', 2600, 0.6, this.out, 0, 'pink', 0.15);
      else if (n === 1) this.tap(t, 0.17 * v, this.out); else this.ride(t, 0.05 * v, this.out);
      return;
    }
    const midi = this.tune.notes[n] + SHIFT[inst];
    if (inst === 'piano') this.piano.play(this.chan, t, midi, dur, 0.5 * v, this.out, { release: 1.1 });
    else if (inst === 'bass') this.upright.play(this.chan, t, midi, Math.max(dur, 0.9), 0.95 * v, this.out, { release: 0.6 });
    else this.saxophone.play(this.chan, t, midi, dur, 0.34 * v, this.out, { attack: 0.03, release: 0.3 });
  }
  /** Remember what the visitor plays, so "Keep that" can catch it afterwards. */
  heard(inst: Inst, n: number, dur = 0.7) {
    const beat = this.beatNow(); this.log.push({ inst, beat, n, dur });
    while (this.log.length && beat - this.log[0].beat > LOOP * 2) this.log.shift();
    return this.log[this.log.length - 1];
  }
  /** Turn the last four bars played on this instrument into a loop. False when there was nothing. */
  keep(inst: Inst) {
    const now = this.beatNow();
    const mine = this.log.filter((x) => x.inst === inst && now - x.beat < LOOP);
    if (!mine.length) return false;
    const seen = new Set<string>(); const notes: Played[] = [];
    for (const x of mine) {
      // Pull each note to the nearest eighth: forgiving, and it always lands with the band.
      const w = Math.floor(x.beat); const f = x.beat - w;
      const beat = f < this.swing / 2 ? w : f < (1 + this.swing) / 2 ? w + 0.5 : w + 1;
      const at = ((beat % LOOP) + LOOP) % LOOP; const key = `${at}/${x.n}`;
      if (!seen.has(key)) { seen.add(key); notes.push({ at, n: x.n, dur: x.dur }); }
    }
    this.loops.set(inst, notes); return true;
  }

  // The sax sounds for as long as it is held, and slides from note to note.
  private breath?: { g: GainNode; src: AudioBufferSourceNode };
  breathOn(n: number, vel: number) {
    const s = this.saxophone.samples; if (!s.length) return;
    this.breathOff(0.05);
    const midi = this.tune.notes[n] + SHIFT.sax; let near = s[0]; for (const x of s) if (Math.abs(x.midi - midi) < Math.abs(near.midi - midi)) near = x;
    const t = this.ctx.currentTime; const src = this.ctx.createBufferSource(); src.buffer = near.buf;
    src.playbackRate.value = 2 ** ((midi - near.midi) / 12); src.detune.setValueAtTime(-35, t); src.detune.linearRampToValueAtTime(0, t + 0.07); // a small scoop into the note
    const g = this.e.gain(0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.17 * vel, t + 0.035);
    src.connect(g).connect(this.out); src.start(t); this.breath = { g, src };
  }
  breathLevel(vel: number) { this.breath?.g.gain.setTargetAtTime(0.17 * vel, this.ctx.currentTime, 0.05); }
  breathOff(secs = 0.14) {
    const b = this.breath; if (!b) return; this.breath = undefined; const t = this.ctx.currentTime;
    b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(0, t, secs / 2); b.src.stop(t + secs * 4);
  }
  /** The brush on the skin: louder the faster it moves, silent when it rests. */
  stirring(speed: number) {
    if (!this.stir) {
      if (!speed) return;
      const s = this.ctx.createBufferSource(); s.buffer = this.e.noise.pink; s.loop = true;
      this.stir = this.e.gain(0); s.connect(this.e.filter('bandpass', 2600, 0.6)).connect(this.stir).connect(this.out); s.start();
    }
    this.stir.gain.setTargetAtTime(Math.min(1, speed) * 0.16, this.ctx.currentTime, 0.04);
  }
}
