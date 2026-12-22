// Calm room sound engine (Web Audio API).
// Nature sounds are real field recordings (public/calm/nature, credits in src/data/calm-credits.ts).
// A short recording looped end to end soon sounds like a loop, so each one is played as a stream of
// overlapping slices taken from random points, crossfaded, so the same stretch never comes round
// in the same order. Music is composed live from sampled instruments (public/calm/inst): chords,
// bass lines and melodies are generated bar by bar, so no two minutes are the same.

type Sched = (t: number) => number; // schedules one event at time t, returns the gap until the next

export type SoundId = 'rain' | 'fire' | 'lofi' | 'birds' | 'waves' | 'wind' | 'night' | 'purr' | 'stream' | 'thunder' | 'train';
export type RecordId = 'lofi' | 'chillhop' | 'rainy' | 'bossa' | 'piano' | 'strings' | 'guitar' | 'lullaby' | 'club' | 'lounge';

/** Every nature sound comes in several versions. The first is the default. */
export const VARIANTS: Record<Exclude<SoundId, 'lofi' | 'train'>, { id: string; name: string }[]> = {
  rain: [{ id: 'window', name: 'On the window' }, { id: 'light', name: 'Light' }, { id: 'heavy', name: 'Heavy' }, { id: 'tent', name: 'On a tent' }, { id: 'leaves', name: 'On leaves' }, { id: 'umbrella', name: 'On an umbrella' }],
  fire: [{ id: 'stove', name: 'Stove' }, { id: 'camp', name: 'Campfire' }],
  birds: [{ id: 'garden', name: 'Garden' }, { id: 'morning', name: 'Dawn chorus' }, { id: 'jungle', name: 'Jungle' }, { id: 'gulls', name: 'Seagulls' }],
  waves: [{ id: 'shore', name: 'Shore' }, { id: 'gentle', name: 'Gentle' }, { id: 'under', name: 'Underwater' }],
  wind: [{ id: 'breeze', name: 'Gusts' }, { id: 'steady', name: 'Steady' }, { id: 'trees', name: 'In the trees' }, { id: 'howl', name: 'Howling' }, { id: 'chimes', name: 'Wind chimes' }],
  night: [{ id: 'summer', name: 'Summer night' }, { id: 'crickets', name: 'Crickets' }, { id: 'frogs', name: 'Frogs' }, { id: 'village', name: 'Village' }],
  stream: [{ id: 'brook', name: 'Brook' }, { id: 'river', name: 'River' }, { id: 'falls', name: 'Waterfall' }, { id: 'drops', name: 'Dripping cave' }],
  thunder: [{ id: 'rolling', name: 'Far rolls' }, { id: 'storm', name: 'Storm overhead' }],
  purr: [{ id: 'real', name: 'Real cat' }, { id: 'soft', name: 'Soft' }],
};
type Bed = { file: string; seg: [number, number]; xf?: number; level?: number };
const BEDS: Record<string, Record<string, Bed>> = {
  rain: { window: { file: 'rain', seg: [20, 45], xf: 4 }, light: { file: 'rain-light', seg: [25, 50], xf: 4 }, heavy: { file: 'rain-heavy', seg: [8, 16] }, tent: { file: 'rain-tent', seg: [20, 45] }, leaves: { file: 'rain-leaves', seg: [15, 30] }, umbrella: { file: 'rain-umbrella', seg: [8, 18] } },
  fire: { stove: { file: 'fire', seg: [8, 18] }, camp: { file: 'fire-camp', seg: [20, 45], xf: 4, level: 1.8 } },
  birds: { garden: { file: 'birds', seg: [25, 50], xf: 4, level: 1.5 }, morning: { file: 'birds-morning', seg: [25, 50], xf: 4, level: 1.2 }, jungle: { file: 'birds-jungle', seg: [25, 50], xf: 4 }, gulls: { file: 'birds-gulls', seg: [12, 25], level: 0.55 } },
  waves: { shore: { file: 'waves', seg: [30, 60], xf: 5, level: 1.3 }, gentle: { file: 'waves-gentle', seg: [30, 60], xf: 5, level: 1.6 }, under: { file: 'waves-under', seg: [12, 25], xf: 4 } },
  wind: { breeze: { file: 'wind', seg: [6, 12], level: 0.6 }, steady: { file: 'wind-steady', seg: [20, 40], xf: 4, level: 0.8 }, trees: { file: 'wind-trees', seg: [15, 30], xf: 4, level: 0.7 }, howl: { file: 'wind-howl', seg: [15, 30], xf: 4, level: 0.85 }, chimes: { file: 'wind-chimes', seg: [20, 40], xf: 4, level: 1.3 } },
  night: { summer: { file: 'night', seg: [15, 35], xf: 4 }, crickets: { file: 'night-crickets', seg: [25, 50], xf: 4 }, frogs: { file: 'night-frogs', seg: [20, 40], xf: 4, level: 1.3 }, village: { file: 'night-village', seg: [25, 50], xf: 4 } },
  stream: { brook: { file: 'stream', seg: [30, 60], xf: 4 }, river: { file: 'stream-river', seg: [30, 60], xf: 4 }, falls: { file: 'stream-falls', seg: [8, 16] }, drops: { file: 'stream-drops', seg: [15, 30], xf: 4, level: 1.4 } },
  thunder: { storm: { file: 'thunder-storm', seg: [20, 40], xf: 4 } },
  purr: { real: { file: 'purr-real', seg: [12, 25], level: 0.65 } },
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pickOne = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const chance = (p: number) => Math.random() < p;

class Channel {
  out: GainNode;
  vol = 0.7;
  on = false;
  gen = 0; // bumps on every start/stop, so a slow-loading build can tell it is stale
  nodes: AudioScheduledSourceNode[] = [];
  scheds: { fn: Sched; next: number }[] = [];
  constructor(public eng: Engine, public build: (c: Channel, gen: number) => unknown) {
    this.out = eng.ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(eng.master);
  }
  live(gen: number) { return this.on && this.gen === gen; }
  start() {
    if (this.on) return;
    this.on = true;
    const gen = ++this.gen;
    Promise.resolve(this.build(this, gen)).then(() => {
      if (!this.live(gen)) return;
      const t = this.eng.ctx.currentTime;
      this.out.gain.cancelScheduledValues(t);
      this.out.gain.setValueAtTime(this.out.gain.value, t);
      this.out.gain.linearRampToValueAtTime(this.vol, t + 2.5);
      this.eng.tick();
    }).catch((e) => { console.warn('calm: could not start sound', e); this.on = false; this.eng.onError?.(); });
  }
  stop() {
    if (!this.on) return;
    this.on = false;
    this.gen++;
    const t = this.eng.ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setValueAtTime(this.out.gain.value, t);
    this.out.gain.linearRampToValueAtTime(0, t + 1.5);
    const nodes = this.nodes;
    this.nodes = [];
    this.scheds = [];
    setTimeout(() => nodes.forEach((n) => { try { n.stop(); } catch {} }), 1700);
  }
  setVol(v: number) {
    this.vol = v;
    if (!this.on) return;
    const t = this.eng.ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(v, t, 0.15);
  }
  every(fn: Sched, delay = 0.05) { this.scheds.push({ fn, next: this.eng.ctx.currentTime + delay }); }
  keep<T extends AudioScheduledSourceNode>(n: T) {
    this.nodes.push(n);
    n.addEventListener('ended', () => { const i = this.nodes.indexOf(n); if (i >= 0) this.nodes.splice(i, 1); });
    return n;
  }
}

const NOTE_PC: Record<string, number> = { C: 0, Cs: 1, D: 2, Ds: 3, E: 4, F: 5, Fs: 6, G: 7, Gs: 8, A: 9, As: 10, B: 11 };
const noteToMidi = (n: string) => { const m = n.match(/^([A-G]s?)(\d)$/)!; return (+m[2] + 1) * 12 + NOTE_PC[m[1]]; };

/** A sampled instrument: a handful of recorded notes, re-pitched to reach the ones in between. */
class Sampler {
  samples: { midi: number; buf: AudioBuffer }[] = [];
  ready: Promise<void>;
  constructor(public eng: Engine, name: string, notes: string[], public trim = 1) {
    this.ready = Promise.all(notes.map(async (n) => {
      const buf = await eng.load(`inst/${name}/${n}.mp3`);
      this.samples.push({ midi: noteToMidi(n), buf });
    })).then(() => { this.samples.sort((a, b) => a.midi - b.midi); });
  }
  /** Play `note` (MIDI number) at time t. Returns the time the note has fully died away. */
  play(c: Channel, t: number, note: number, dur: number, vel: number, dest: AudioNode, o: { release?: number; attack?: number; pan?: number; detune?: number } = {}) {
    if (!this.samples.length) return t;
    let s = this.samples[0];
    for (const x of this.samples) if (Math.abs(x.midi - note) < Math.abs(s.midi - note)) s = x;
    const e = this.eng; const ctx = e.ctx;
    const src = ctx.createBufferSource(); src.buffer = s.buf;
    src.playbackRate.value = Math.pow(2, (note - s.midi) / 12);
    if (o.detune) src.detune.value = o.detune;
    const g = ctx.createGain(); const peak = vel * this.trim;
    const a = o.attack ?? 0.004; const rel = o.release ?? 0.6;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + Math.max(a, dur)); g.gain.setTargetAtTime(0, t + Math.max(a, dur), rel / 4);
    let node: AudioNode = src.connect(g);
    if (o.pan) { const p = e.pan(o.pan); node = node.connect(p); }
    node.connect(dest);
    const end = t + Math.max(a, dur) + rel;
    src.start(t); src.stop(Math.min(end, t + s.buf.duration / src.playbackRate.value));
    c.keep(src);
    return end;
  }
}

export class Engine {
  ctx: AudioContext;
  master: GainNode;
  verb: ConvolverNode;
  verbIn: GainNode;
  noise: Record<'white' | 'pink' | 'brown', AudioBuffer>;
  ch: Record<SoundId, Channel>;
  record: RecordId = 'lofi';
  variant: Record<string, string> = {};
  bufs = new Map<string, Promise<AudioBuffer>>();
  inst: Record<string, Sampler> = {};
  onThunder?: () => void;
  onError?: () => void;
  timer = 0;
  trainSpeed = 1; // the Night train's lever sets how fast the wheels clack

  constructor(public base: string) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AC();
    const ctx = this.ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(comp).connect(ctx.destination);
    // A warm room reverb: decorrelated stereo tail, darker as it fades, with a short pre-delay.
    this.verb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 3.2); const pre = Math.floor(ctx.sampleRate * 0.02);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c); let lp = 0;
      for (let i = pre; i < len; i++) {
        const k = (i - pre) / (len - pre);
        const a = 0.25 + 0.7 * k; // smoothing grows with time, so high frequencies die first
        lp = lp * a + (Math.random() * 2 - 1) * (1 - a);
        d[i] = lp * Math.pow(1 - k, 2.2) * 1.8;
      }
    }
    this.verb.buffer = ir;
    this.verbIn = ctx.createGain(); this.verbIn.gain.value = 0.45;
    this.verbIn.connect(this.verb).connect(this.master);
    this.noise = { white: this.makeNoise('white'), pink: this.makeNoise('pink'), brown: this.makeNoise('brown') };
    const C = (f: (c: Channel, gen: number) => unknown) => new Channel(this, f);
    this.ch = {
      rain: C(rain), fire: C(fire), lofi: C(music), birds: C(birds), waves: C(waves), wind: C(wind),
      night: C(night), purr: C(purr), stream: C(stream), thunder: C(thunder), train: C(train),
    };
    this.ch.lofi.vol = 0.6; this.ch.night.vol = 0.5; this.ch.purr.vol = 0.8; this.ch.thunder.vol = 0.6; this.ch.train.vol = 0.6;
    // One look-ahead scheduler for every event-based sound. Looks 1.5 s ahead so background tabs
    // (where timers slow to once a second) keep playing smoothly.
    this.timer = window.setInterval(() => this.tick(), 100);
  }

  load(path: string) {
    let p = this.bufs.get(path);
    if (!p) {
      p = fetch(this.base + path).then((r) => { if (!r.ok) throw new Error(`${r.status} ${path}`); return r.arrayBuffer(); })
        .then((a) => this.ctx.decodeAudioData(a));
      p.catch(() => this.bufs.delete(path));
      this.bufs.set(path, p);
    }
    return p;
  }
  sampler(name: string, notes: string, trim: number) { return (this.inst[name] ??= new Sampler(this, name, notes.split(' '), trim)); }

  makeNoise(kind: 'white' | 'pink' | 'brown') {
    const len = this.ctx.sampleRate * 7;
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === 'white') d[i] = w * 0.5;
        else if (kind === 'pink') {
          b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
          b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
          d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
        } else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      }
    }
    return buf;
  }

  /** A looping noise source, started at a random point. */
  loop(c: Channel, kind: 'white' | 'pink' | 'brown') {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise[kind]; s.loop = true;
    s.start(0, Math.random() * 6);
    return c.keep(s);
  }
  filter(type: BiquadFilterType, f: number, q = 0.7) { const b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
  gain(v: number) { const g = this.ctx.createGain(); g.gain.value = v; return g; }
  pan(p: number) { const s = this.ctx.createStereoPanner(); s.pan.value = Math.max(-1, Math.min(1, p)); return s; }

  /**
   * Play a recording as an endless, never-repeating bed: slices of `seg` seconds from random points,
   * each crossfaded into the next with an equal-power curve over `xf` seconds.
   */
  bed(c: Channel, buf: AudioBuffer, dest: AudioNode, seg: [number, number], xf = 3, rate = 0.015) {
    const fadeIn = new Float32Array(32).map((_, i) => Math.sin((i / 31) * Math.PI / 2));
    const fadeOut = new Float32Array(32).map((_, i) => Math.cos((i / 31) * Math.PI / 2));
    const maxLen = buf.duration - 0.2;
    c.every((t) => {
      const len = Math.min(maxLen, rnd(seg[0], seg[1]));
      const f = Math.min(xf, len / 3);
      const off = Math.random() * Math.max(0, buf.duration - len - 0.1);
      const s = this.ctx.createBufferSource(); s.buffer = buf;
      s.playbackRate.value = 1 + rnd(-rate, rate);
      const g = this.gain(0);
      g.gain.setValueCurveAtTime(fadeIn, t, f);
      g.gain.setValueCurveAtTime(fadeOut, t + len - f, f);
      s.connect(g).connect(dest);
      s.start(t, off); s.stop(t + len + 0.05);
      c.keep(s);
      return len - f;
    }, 0.05);
  }

  /** A short burst of noise (crackles, hats, snares, brushes). */
  burst(t: number, dur: number, peak: number, type: BiquadFilterType, f: number, q: number, dest: AudioNode, pan = 0, kind: 'white' | 'pink' = 'white', attack = 0.002) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noise[kind];
    const bf = this.filter(type, f, q); const g = this.gain(0); const p = this.pan(pan);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur);
    s.connect(bf).connect(g).connect(p).connect(dest);
    s.start(t, Math.random() * 6); s.stop(t + attack + dur + 0.05);
  }
  /** A short tone with an envelope. */
  tone(t: number, f: number, dur: number, peak: number, dest: AudioNode, type: OscillatorType = 'sine', attack = 0.005) {
    const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    const g = this.gain(0);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + attack + dur + 0.05);
    return o;
  }
  /** A soft bell, used as a cue by the breathing guide and focus timer. */
  /** A struck singing bowl: a slow-beating pair of partials that rings for a long time. */
  bowl(f = 196, peak = 0.16) {
    const t = this.ctx.currentTime + 0.02; const g = this.gain(1); g.connect(this.master); g.connect(this.verbIn);
    [[1, 1, 12], [1.004, 0.6, 12], [2.71, 0.35, 7], [2.716, 0.25, 7], [5.15, 0.12, 4], [8.2, 0.05, 2]].forEach(([m, a, d]) => this.tone(t, f * m, d, peak * a, g, 'sine', 0.004));
    this.burst(t, 0.03, peak * 0.5, 'bandpass', f * 6, 2, g);
  }
  chime(f = 528, peak = 0.12) {
    const t = this.ctx.currentTime + 0.02; const g = this.gain(1); g.connect(this.master); g.connect(this.verbIn);
    [[1, 1, 4], [2.76, 0.35, 1.6], [5.4, 0.12, 0.8]].forEach(([m, a, d]) => this.tone(t, f * m, d, peak * a, g, 'sine', 0.01));
  }

  tick() {
    const until = this.ctx.currentTime + 1.5;
    for (const c of Object.values(this.ch)) {
      if (!c.on) continue;
      for (const s of c.scheds) while (s.next < until) { const at = Math.max(s.next, this.ctx.currentTime); s.next = at + Math.max(0.01, s.fn(at)); }
    }
  }

  async resume() { if (this.ctx.state !== 'running') await this.ctx.resume(); }
  /** An always-on channel for one-off sounds (a piano key, a clink) outside the records. */
  fx?: Channel;
  fxChannel() { if (!this.fx) { this.fx = new Channel(this, () => {}); this.fx.on = true; this.fx.out.gain.value = 1; } return this.fx; }
  /** Play one piano note now (used by the Hangout piano). */
  async key(midi: number, vel = 0.5) {
    const p = ins(this).piano; await p.ready;
    const c = this.fxChannel(); const bus = this.gain(1.8); bus.connect(c.out); bus.connect(this.gain(0.3)).connect(this.verbIn);
    p.play(c, this.ctx.currentTime + 0.005, midi, 0.8, vel, bus, { release: 1.1 });
  }
  /** Play one note on any of the sampled instruments now (the Hangout's double bass, for one). */
  async note(name: 'bass' | 'guitar' | 'harp' | 'xylo' | 'violin' | 'horn' | 'flute', midi: number, vel = 0.5, dur = 1.2) {
    const p = ins(this)[name]; await p.ready;
    const c = this.fxChannel(); const bus = this.gain(1.6); bus.connect(c.out); bus.connect(this.gain(0.25)).connect(this.verbIn);
    p.play(c, this.ctx.currentTime + 0.005, midi, dur, vel, bus, { release: 0.8 });
  }
  set(id: SoundId, on: boolean) { on ? this.ch[id].start() : this.ch[id].stop(); }
  /** Change the record. If music is playing, the old one fades out as the new one starts. */
  setRecord(r: RecordId) {
    if (r === this.record) return;
    this.record = r; this.restart('lofi');
  }
  /** A new track on the same record: a fresh key, tempo, progression and tune. */
  nextTrack() { this.restart('lofi'); }
  /** Switch a sound to another version, crossfading if it is playing. */
  setVariant(id: SoundId, v: string) {
    if (this.variant[id] === v) return;
    this.variant[id] = v; this.restart(id);
  }
  restart(id: SoundId) {
    const c = this.ch[id];
    if (!c.on) return;
    c.stop();
    const fresh = new Channel(this, c.build); fresh.vol = c.vol;
    this.ch[id] = fresh; fresh.start();
  }
  /** Fade everything out over `secs`, then stop. */
  fadeOut(secs: number, done: () => void) {
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t); this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(0, t + secs);
    setTimeout(() => { (Object.keys(this.ch) as SoundId[]).forEach((k) => this.ch[k].stop()); this.master.gain.setValueAtTime(0.9, this.ctx.currentTime + 1.8); done(); }, secs * 1000);
  }
}

// ---------- Nature ----------

const variantOf = (c: Channel, id: keyof typeof VARIANTS) => c.eng.variant[id] || VARIANTS[id][0].id;
const playBed = async (c: Channel, gen: number, b: Bed) => {
  const e = c.eng; const buf = await e.load(`nature/${b.file}.mp3`);
  if (!c.live(gen)) return;
  const g = e.gain(b.level ?? 1); g.connect(c.out);
  e.bed(c, buf, g, b.seg, b.xf ?? 3);
  return g;
};
const recording = (id: keyof typeof VARIANTS) => (c: Channel, gen: number) => playBed(c, gen, BEDS[id][variantOf(c, id)]);

const birds = recording('birds');
const waves = recording('waves');
const stream = recording('stream');

async function rain(c: Channel, gen: number) {
  const e = c.eng;
  if (!(await recording('rain')(c, gen))) return;
  // On the window: a few drops landing on the glass, close and to the sides.
  if (variantOf(c, 'rain') === 'window') c.every((t) => { e.burst(t, rnd(0.01, 0.03), rnd(0.01, 0.04), 'bandpass', rnd(2500, 5000), 5, c.out, rnd(-0.9, 0.9)); return rnd(0.4, 2.2); }, 2);
}

async function fire(c: Channel, gen: number) {
  const e = c.eng;
  if (!(await recording('fire')(c, gen))) return;
  // Extra pops and the odd shifting log, so the fire has its own life on top of the recording.
  c.every((t) => {
    const n = chance(0.15) ? Math.floor(rnd(3, 6)) : 1; const p = rnd(-0.35, 0.35);
    for (let i = 0; i < n; i++) e.burst(t + i * rnd(0.01, 0.05), rnd(0.004, 0.02), rnd(0.05, 0.22), 'bandpass', rnd(1200, 4200), 1.2, c.out, p);
    return rnd(1.2, 5);
  }, 1);
  c.every((t) => { e.burst(t, 0.5, 0.12, 'lowpass', 500, 0.8, c.out, rnd(-0.3, 0.3), 'pink', 0.05); return rnd(30, 90); }, rnd(20, 50));
}

async function wind(c: Channel, gen: number) {
  const e = c.eng;
  const g = await recording('wind')(c, gen);
  if (!g || variantOf(c, 'wind') !== 'breeze') return;
  // Gusts: a band of noise that swells, moves and changes colour, layered over the recording.
  const bp = e.filter('bandpass', 500, 0.9); const gg = e.gain(0.4); const p = e.pan(0);
  e.loop(c, 'pink').connect(bp).connect(gg).connect(p).connect(c.out);
  c.every((t) => {
    bp.frequency.setTargetAtTime(rnd(220, 900), t, 1.8); bp.Q.setTargetAtTime(rnd(0.6, 2.5), t, 1.8);
    gg.gain.setTargetAtTime(rnd(0.1, 0.9), t, 1.6); p.pan.setTargetAtTime(rnd(-0.6, 0.6), t, 2);
    g.gain.setTargetAtTime(rnd(0.35, 0.8), t, 2.5);
    return rnd(2, 4.5);
  });
}

async function night(c: Channel, gen: number) {
  const e = c.eng;
  if (!(await recording('night')(c, gen))) return;
  if (!['summer', 'village'].includes(variantOf(c, 'night'))) return;
  // A far-off owl now and then.
  c.every((t) => {
    const p = e.pan(rnd(-0.7, 0.7)); p.connect(e.verbIn); const lp = e.filter('lowpass', 900); lp.connect(p);
    const hoot = (s: number, f: number, d: number, a: number) => { const o = e.tone(s, f, d, a, lp, 'sine', 0.07); o.frequency.linearRampToValueAtTime(f * 0.94, s + d); };
    hoot(t, 410, 0.4, 0.05); hoot(t + 0.55, 395, 0.25, 0.035); hoot(t + 0.85, 390, 0.8, 0.045);
    return rnd(25, 60);
  }, rnd(10, 25));
}

async function thunder(c: Channel, gen: number) {
  const e = c.eng;
  if (variantOf(c, 'thunder') === 'storm') {
    if (!(await recording('thunder')(c, gen))) return;
    c.every(() => { if (c.live(gen)) e.onThunder?.(); return rnd(15, 40); }, rnd(4, 10));
    return;
  }
  const buf = await e.load('nature/storm.mp3');
  if (!c.live(gen)) return;
  // A distant low rumble underneath, then rolls of thunder at uneven gaps.
  e.loop(c, 'brown').connect(e.filter('lowpass', 120)).connect(e.gain(0.25)).connect(c.out);
  c.every((t) => {
    const len = rnd(8, 16); const off = Math.random() * (buf.duration - len);
    const s = e.ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rnd(0.85, 1.02);
    const g = e.gain(0); const near = chance(0.3);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(near ? 1 : rnd(0.35, 0.7), t + 0.4); g.gain.setTargetAtTime(0, t + len - 3, 1);
    const lp = e.filter('lowpass', near ? 6000 : rnd(900, 2000));
    s.connect(lp).connect(g).connect(e.pan(rnd(-0.6, 0.6))).connect(c.out);
    s.start(t, off); s.stop(t + len); c.keep(s);
    const wait = (t - e.ctx.currentTime) * 1000;
    setTimeout(() => { if (c.live(gen)) e.onThunder?.(); }, Math.max(0, wait - (near ? 0 : 900)));
    return rnd(18, 55);
  }, rnd(3, 8));
}

function purr(c: Channel, gen: number) {
  if (variantOf(c, 'purr') === 'real') return recording('purr')(c, gen);
  const e = c.eng;
  const am = e.gain(0); const g = e.gain(0.9);
  e.loop(c, 'brown').connect(e.filter('lowpass', 170)).connect(am).connect(g).connect(c.out);
  e.loop(c, 'pink').connect(e.filter('bandpass', 600, 1.2)).connect(e.gain(0.02)).connect(am);
  const lfo = c.keep(e.ctx.createOscillator()); lfo.frequency.value = 25; lfo.type = 'triangle';
  const depth = e.gain(0.5); lfo.connect(depth).connect(am.gain); am.gain.value = 0.5;
  lfo.start();
  // Breathing in and out: a little quieter and faster on the in-breath.
  c.every((t) => {
    const r = rnd(24, 27);
    g.gain.setTargetAtTime(0.45, t, 0.25); lfo.frequency.setTargetAtTime(r + 3, t, 0.2);
    g.gain.setTargetAtTime(1, t + 1.3, 0.25); lfo.frequency.setTargetAtTime(r - 2, t + 1.3, 0.2);
    return rnd(3, 3.8);
  });
}

// ---------- Music ----------
// Eight records. Each one is composed as it plays from the same small music-theory kit:
// a key, a chord progression (picked from many, voiced smoothly), a bass line and a melody that
// develops a short motif. The key, progression, tempo and arrangement keep changing.

const midiHz = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
const CHORD: Record<string, number[]> = {
  maj7: [0, 4, 7, 11], maj9: [0, 4, 7, 11, 14], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], dom9: [0, 4, 7, 10, 14],
  dom7: [0, 4, 7, 10], dom13: [0, 4, 10, 14, 21], alt: [0, 4, 10, 15, 20], m7b5: [0, 3, 6, 10],
  sus: [0, 5, 7, 10, 14], add9: [0, 4, 7, 14], six9: [0, 4, 7, 9, 14], m6: [0, 3, 7, 9], maj: [0, 4, 7], min: [0, 3, 7], m11: [0, 3, 7, 10, 17],
};
type Chord = [number, string]; // [root in semitones above the key, chord type]
const JAZZY: Chord[][] = [
  [[5, 'maj9'], [4, 'm9'], [2, 'm9'], [0, 'maj9']],
  [[2, 'm9'], [7, 'dom9'], [0, 'maj9'], [9, 'm7']],
  [[0, 'maj7'], [9, 'm9'], [2, 'm7'], [7, 'sus']],
  [[9, 'm9'], [5, 'maj7'], [0, 'six9'], [7, 'sus']],
  [[0, 'maj9'], [4, 'm7'], [5, 'maj7'], [5, 'm6']],
  [[2, 'm11'], [4, 'm7'], [5, 'maj9'], [7, 'sus']],
  [[5, 'maj7'], [7, 'sus'], [4, 'm7'], [9, 'm9']],
  [[9, 'm11'], [2, 'm9'], [7, 'dom9'], [0, 'maj9']],
];
const FOLK: Chord[][] = [
  [[0, 'add9'], [7, 'maj'], [9, 'min'], [5, 'add9']],
  [[0, 'maj'], [5, 'add9'], [0, 'maj'], [7, 'sus']],
  [[9, 'min'], [5, 'maj7'], [0, 'add9'], [7, 'maj']],
  [[0, 'add9'], [4, 'min'], [5, 'maj7'], [7, 'sus']],
  [[5, 'maj7'], [0, 'add9'], [2, 'm7'], [7, 'sus']],
];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const PENTA = [0, 2, 4, 7, 9];

/** Voice a chord near the previous voicing so the hands move as little as possible. */
const voice = (key: number, [root, type]: Chord, centre: number, rootless = true) => {
  const iv = CHORD[type].filter((x, i) => !(rootless && i === 0 && CHORD[type].length > 3));
  return iv.map((x) => {
    const pc = (key + root + x) % 12;
    let n = pc + 12 * Math.round((centre - pc) / 12);
    if (n - centre > 6) n -= 12; if (centre - n > 6) n += 12;
    return n;
  }).sort((a, b) => a - b);
};
const chordTones = (key: number, [root, type]: Chord) => CHORD[type].map((x) => (key + root + x) % 12);
const inScale = (key: number, scale: number[], lo: number, hi: number) => {
  const out: number[] = []; for (let n = lo; n <= hi; n++) if (scale.includes(((n - key) % 12 + 12) % 12)) out.push(n); return out;
};

/** Melody that states a motif, then answers it, shifts it or rests, always landing on chord tones. */
class Melody {
  motif: { step: number; dur: number; move: number }[] = [];
  last = 76;
  constructor(public lo: number, public hi: number, public steps = 16) { this.fresh(); }
  fresh() {
    const n = Math.floor(rnd(3, 6)); let at = pickOne([0, 2, 4]); this.motif = [];
    for (let i = 0; i < n && at < this.steps * 0.75; i++) {
      const dur = pickOne([2, 2, 3, 4, 6]);
      this.motif.push({ step: at, dur, move: pickOne([-2, -1, -1, 1, 1, 2, 0, 3, -3]) });
      at += dur;
    }
  }
  /** Notes for one bar: [step, note, length in steps]. */
  bar(key: number, chord: Chord, scale: number[], mood: 'state' | 'vary' | 'answer' | 'rest') {
    if (mood === 'rest') return [];
    const pool = inScale(key, scale, this.lo, this.hi); const tones = chordTones(key, chord);
    const nearestTone = (n: number) => pool.filter((p) => tones.includes(p % 12)).reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a), pool[0]);
    let idx = pool.indexOf(nearestTone(this.last));
    const out: [number, number, number][] = [];
    this.motif.forEach((m, i) => {
      let move = m.move;
      if (mood === 'vary') move = -move;
      if (mood === 'answer' && i === this.motif.length - 1) move = pickOne([-2, -1, 1]);
      idx = Math.max(0, Math.min(pool.length - 1, idx + move));
      let n = pool[idx];
      if (m.step % 4 === 0 || i === this.motif.length - 1) { n = nearestTone(n); idx = pool.indexOf(n); }
      out.push([m.step, n, m.dur]);
    });
    if (out.length) this.last = out[out.length - 1][1];
    return out;
  }
}

/** Shared buses for one record: a dry bus through gentle tape wobble, and a reverb send. */
function buses(c: Channel, wet: number, tone = 9000, wobble = 0.0012) {
  const e = c.eng;
  const tape = e.ctx.createDelay(0.1); tape.delayTime.value = 0.012;
  const wow = c.keep(e.ctx.createOscillator()); wow.frequency.value = rnd(0.35, 0.6);
  wow.connect(e.gain(wobble)).connect(tape.delayTime); wow.start();
  const lp = e.filter('lowpass', tone); tape.connect(lp).connect(c.out);
  const send = e.gain(wet); send.connect(e.verbIn);
  const bus = e.gain(1); bus.connect(tape); bus.connect(send);
  return bus;
}

const ins = (e: Engine) => ({
  piano: e.sampler('piano', 'C2 Ds2 Fs2 A2 C3 Ds3 Fs3 A3 C4 Ds4 Fs4 A4 C5 Ds5 Fs5 A5 C6 Ds6 Fs6 A6 C7', 1),
  bass: e.sampler('bass', 'G1 As1 C2 D2 E2 Fs2 Gs2 A2 Cs3 E3 Gs3 B3', 0.22),
  guitar: e.sampler('guitar', 'E2 A2 D3 Fs3 A3 Cs4 E4 Gs4 B4 D5', 0.5),
  flute: e.sampler('flute', 'C4 E4 A4 C5 E5 A5 C6 E6', 0.2),
  harp: e.sampler('harp', 'C3 E3 G3 B3 D4 F4 A4 C5 E5 G5 B5 D6 F6 A6', 0.42),
  xylo: e.sampler('xylo', 'G4 C5 G5 C6 G6 C7', 0.6),
  violin: e.sampler('violin', 'G3 C4 E4 G4 A4 C5 E5 G5 A5 C6 E6', 0.28),
  horn: e.sampler('horn', 'A1 C2 D3 F3 A3 C4 D5 F5', 0.2),
});

async function music(c: Channel, gen: number) {
  const e = c.eng; const I = ins(e);
  const need: Record<RecordId, Sampler[]> = {
    lofi: [I.piano, I.flute, I.guitar, I.xylo],
    chillhop: [I.piano, I.guitar, I.xylo],
    rainy: [I.piano, I.flute],
    bossa: [I.guitar, I.flute, I.piano],
    piano: [I.piano, I.bass, I.harp, I.violin],
    strings: [I.violin, I.bass, I.harp, I.horn],
    guitar: [I.guitar, I.flute, I.bass],
    lullaby: [I.harp, I.xylo, I.flute, I.violin],
    club: [I.piano, I.horn],
    lounge: [I.horn],
  };
  const rec = e.record;
  await Promise.all(need[rec].map((s) => s.ready));
  if (!c.live(gen)) return;
  // Even out loudness between records (measured in a browser), so switching never jumps or vanishes.
  const TRIM: Record<RecordId, number> = { lofi: 1.9, chillhop: 1.6, rainy: 2.6, bossa: 1.05, piano: 3.2, guitar: 1.5, lullaby: 1, strings: 1.6, club: 2.2, lounge: 2.2 };
  const trim = e.gain(TRIM[rec]); c.out.disconnect(); c.out.connect(trim).connect(e.master);
  if (rec === 'lofi' || rec === 'chillhop' || rec === 'rainy') lofiRecord(c, I, STYLES[rec]);
  else ({ bossa: bossaRecord, strings: stringsRecord, piano: pianoRecord, guitar: guitarRecord, lullaby: lullabyRecord, club: clubRecord, lounge: (c: Channel, I: ReturnType<typeof ins>) => clubRecord(c, I, true) })[rec](c, I);
}

/** Vinyl hiss and the odd crackle, shared by the records. */
function vinyl(c: Channel, level = 1) {
  const e = c.eng;
  e.loop(c, 'pink').connect(e.filter('bandpass', 3200, 0.5)).connect(e.gain(0.018 * level)).connect(c.out);
  c.every((t) => { e.burst(t, 0.003, rnd(0.03, 0.14) * level, 'highpass', 2200, 0.7, c.out, rnd(-0.5, 0.5)); return -Math.log(Math.random()) * 0.4; });
}

type LeadName = 'flute' | 'xylo' | 'piano' | 'guitar';
type Style = { bpm: [number, number]; swing: [number, number]; tone: number; progs: Chord[][]; leads: LeadName[]; scale: number[]; half: number; hats: number; vinyl: number; melody: number };
const SAD: Chord[][] = [
  [[9, 'm9'], [2, 'm7'], [4, 'm7'], [9, 'm9']],
  [[9, 'm11'], [5, 'maj7'], [2, 'm9'], [4, 'm7']],
  [[9, 'm9'], [7, 'sus'], [5, 'maj9'], [4, 'm7']],
  [[2, 'm9'], [4, 'm7'], [9, 'm9'], [9, 'm6']],
  [[5, 'maj7'], [4, 'm7'], [9, 'm9'], [9, 'm9']],
];
const MINOR_PENTA = [9, 0, 2, 4, 7]; // the minor pentatonic of the relative minor, in the key's terms
const STYLES: Record<'lofi' | 'chillhop' | 'rainy', Style> = {
  lofi: { bpm: [68, 80], swing: [0.12, 0.22], tone: 2600, progs: JAZZY, leads: ['flute', 'xylo', 'piano', 'guitar'], scale: PENTA, half: 0.2, hats: 0.2, vinyl: 1, melody: 0.3 },
  chillhop: { bpm: [84, 92], swing: [0.06, 0.12], tone: 3800, progs: JAZZY, leads: ['guitar', 'guitar', 'xylo', 'piano'], scale: MAJOR, half: 0.05, hats: 0.55, vinyl: 0.5, melody: 0.5 },
  rainy: { bpm: [60, 68], swing: [0.14, 0.22], tone: 1900, progs: SAD, leads: ['flute', 'piano', 'piano'], scale: MINOR_PENTA, half: 0.6, hats: 0.1, vinyl: 1.6, melody: 0.4 },
};

function lofiRecord(c: Channel, I: ReturnType<typeof ins>, st: Style = STYLES.lofi) {
  const e = c.eng; vinyl(c, st.vinyl);
  const keys = buses(c, 0.3, st.tone, 0.0016);
  const lead = buses(c, 0.45, 5200, 0.0012);
  const low = buses(c, 0.05, 900, 0.0008);
  const drums = e.gain(0.75); drums.connect(e.filter('lowpass', 6500)).connect(c.out);

  let key = Math.floor(rnd(0, 12)); let prog = pickOne(st.progs); let bpm = Math.round(rnd(...st.bpm));
  let step = 60 / bpm / 4; let swing = step * rnd(...st.swing);
  let centre = 64; let voicing: number[] = [];
  const mel = new Melody(67, 86);
  let leadIns: LeadName = pickOne(st.leads);
  let section = { drums: true, melody: false, guitar: false, half: false };
  let bar = 0; let s = 0; let pattern = 0;
  const KICKS = [[0, 7, 10], [0, 6, 10], [0, 3, 10], [0, 8, 11]];

  const newSection = () => {
    if (bar % 32 === 0 && bar > 0) { // a new key and tempo every 32 bars, through a short breath
      key = (key + pickOne([5, 7, 2, 10, 3, 9])) % 12; bpm = Math.round(rnd(...st.bpm)); step = 60 / bpm / 4; swing = step * rnd(...st.swing);
    }
    if (bar % 16 === 0) { prog = pickOne(st.progs); mel.fresh(); leadIns = pickOne(st.leads); pattern = Math.floor(rnd(0, KICKS.length)); }
    const breakdown = bar % 32 === 24 && chance(0.7);
    section = { drums: !breakdown && !(bar % 32 < 4 && bar > 0 && chance(0.5)), melody: bar % 16 >= 8 || chance(st.melody), guitar: chance(0.35), half: chance(st.half) };
  };

  c.every((t) => {
    if (s === 0 && bar % 8 === 0) newSection();
    const chord = prog[bar % 4]; const at = t + (s % 2 ? swing : 0);
    // Keys: a soft piano chord, sometimes pushed or repeated, with a light strum.
    if (s === 0) {
      voicing = voice(key, chord, centre); centre = Math.max(58, Math.min(68, Math.round(voicing.reduce((a, b) => a + b, 0) / voicing.length) + pickOne([-1, 0, 1])));
      voicing.forEach((n, k) => I.piano.play(c, at + k * rnd(0.01, 0.03), n, step * rnd(10, 14), rnd(0.2, 0.28), keys, { release: 1.2, pan: rnd(-0.15, 0.15) }));
    } else if ((s === 10 && chance(0.3)) || (s === 14 && chance(0.15))) {
      voicing.slice(-3).forEach((n, k) => I.piano.play(c, at + k * 0.015, n, step * 3, 0.14, keys, { release: 0.8 }));
    }
    // Guitar: muted plucks from the chord in some sections.
    if (section.guitar && (s === 6 || s === 12) && chance(0.6)) I.guitar.play(c, at, pickOne(voicing) + 12, step * 2, 0.22, lead, { release: 0.4, pan: 0.4 });
    // Bass: a round, plucked synth bass that walks to the next root.
    const root = 36 + ((key + chord[0]) % 12); const next = 36 + ((key + prog[(bar + 1) % 4][0]) % 12);
    const bassAt = (n: number, len: number, v: number) => {
      e.tone(at, midiHz(n), step * len, v, low, 'triangle', 0.01); e.tone(at, midiHz(n), step * len, v * 1.3, low, 'sine', 0.008);
    };
    if (s === 0) bassAt(root, 6, 0.3);
    else if (s === 8 && chance(0.7)) bassAt(root + pickOne([7, 12, 0, 3, 4].filter((x) => chordTones(key, chord).includes((root + x) % 12))), 3, 0.24);
    else if (s === 14 && chance(0.4)) bassAt(next + pickOne([-1, 1, 2, -2]), 2, 0.2);
    // Melody.
    if (section.melody && s === 0) {
      const notes = mel.bar(key, chord, chance(0.6) ? st.scale : MAJOR, pickOne(['state', 'state', 'vary', 'answer', 'rest']));
      const inst = I[leadIns]; const v = leadIns === 'flute' ? 0.5 : leadIns === 'xylo' ? 0.35 : leadIns === 'guitar' ? 0.35 : 0.24;
      notes.forEach(([st, n, len]) => inst.play(c, t + st * step + (st % 2 ? swing : 0), leadIns === 'guitar' ? n - 12 : n, step * len * 0.9, v * rnd(0.8, 1.1), lead, { attack: leadIns === 'flute' ? 0.06 : 0.004, release: leadIns === 'flute' ? 0.35 : 0.9, pan: rnd(-0.3, 0.3) }));
    }
    // Drums: soft kick, a brushed snare with a woody body, and hats that breathe.
    if (section.drums) {
      const kicks = KICKS[pattern];
      if (kicks.includes(s) && !(section.half && s !== 0) && (s === 0 || chance(0.85))) {
        const o = e.tone(at, 110, 0.32, 0.7, drums, 'sine', 0.002); o.frequency.exponentialRampToValueAtTime(44, at + 0.11);
        e.burst(at, 0.01, 0.06, 'bandpass', 1800, 1, drums);
      }
      if ((s === 4 || s === 12) && !(section.half && s === 4)) {
        e.burst(at, rnd(0.16, 0.24), 0.28, 'bandpass', rnd(1500, 2100), 0.7, drums, 0, 'pink');
        e.tone(at, 185, 0.07, 0.14, drums, 'triangle', 0.002);
      }
      if (s === 15 && chance(0.15)) e.burst(at, 0.05, 0.12, 'bandpass', 3000, 2, drums, -0.2); // ghost note
      if (s % 2 === 0 || chance(st.hats)) e.burst(at, s % 4 === 2 ? 0.07 : 0.025, (s % 4 === 2 ? 0.09 : 0.045) * rnd(0.6, 1.2), 'highpass', rnd(6500, 8500), 0.7, drums, 0.25);
    }
    s++; if (s === 16) { s = 0; bar++; }
    return step;
  }, 0.3);
}

/** Bossa: syncopated guitar comping, a two-feel bass, rim clicks and shaker, and a flute or piano tune. */
function bossaRecord(c: Channel, I: ReturnType<typeof ins>) {
  const e = c.eng; vinyl(c, 0.3);
  const gtr = buses(c, 0.3, 6000, 0.0006);
  const lead = buses(c, 0.5, 6000, 0.0008);
  const low = buses(c, 0.05, 900, 0.0004);
  const perc = e.gain(0.6); perc.connect(c.out);
  let key = Math.floor(rnd(0, 12)); let prog = pickOne(JAZZY); const eighth = 60 / rnd(124, 138) / 2;
  const mel = new Melody(69, 86, 16); let leadIns: 'flute' | 'piano' = 'flute';
  const COMP = [[0, 3, 6, 10, 13], [0, 3, 6, 9, 12], [2, 5, 8, 11, 14]];
  let comp = pickOne(COMP); let i = 0; let tones: number[] = [];
  c.every((t) => {
    const s = i % 16; const bar = Math.floor(i / 8); const chord = prog[Math.floor(bar / 2) % 4];
    if (s === 0) {
      if (bar % 16 === 0 && bar) { prog = pickOne(JAZZY); if (chance(0.5)) key = (key + pickOne([5, 7, 2])) % 12; comp = pickOne(COMP); }
      if (bar % 8 === 0) { mel.fresh(); leadIns = chance(0.6) ? 'flute' : 'piano'; }
      if (bar % 8 >= 4 || chance(0.3)) mel.bar(key, chord, MAJOR, pickOne(['state', 'vary', 'answer'])).forEach(([st, n, len]) =>
        I[leadIns].play(c, t + st * eighth, n, eighth * len * 0.9, leadIns === 'flute' ? 0.45 : 0.25, lead, { attack: leadIns === 'flute' ? 0.05 : 0.004, release: 0.5 }));
    }
    if (s === 0 || s === 8) tones = voice(key, chord, 60);
    if (comp.includes(s)) tones.forEach((n, k) => I.guitar.play(c, t + k * 0.012, n, eighth * 1.6, 0.28, gtr, { release: 0.25, pan: 0.2 }));
    // Bass on beats one and three of each bar: root, then the fifth below.
    const root = 36 + ((key + chord[0]) % 12);
    if (s % 8 === 0) { e.tone(t, midiHz(root), eighth * 3, 0.3, low, 'sine', 0.008); e.tone(t, midiHz(root), eighth * 3, 0.15, low, 'triangle', 0.01); }
    if (s % 8 === 4) { e.tone(t, midiHz(root - 5), eighth * 3, 0.26, low, 'sine', 0.008); }
    if ([0, 3, 6, 10, 12].includes(s)) e.burst(t, 0.03, 0.12, 'bandpass', 2400, 3, perc, -0.2); // rim
    e.burst(t, 0.04, s % 2 ? 0.025 : 0.04, 'highpass', 6000, 0.7, perc, 0.35, 'white', 0.01); // shaker
    i++;
    return eighth;
  }, 0.3);
}

/** Night piano: slow, overlapping piano phrases of different lengths that drift in and out of
 * phase (an idea from ambient music), over a bowed bass and the odd harp. Nothing lines up the
 * same way twice. */
function pianoRecord(c: Channel, I: ReturnType<typeof ins>) {
  const e = c.eng; vinyl(c, 0.4);
  const bus = buses(c, 0.75, 5000, 0.0006); bus.gain.value = 0.75;
  const low = buses(c, 0.5, 1200, 0.0003);
  let key = Math.floor(rnd(0, 12)); const scale = chance(0.5) ? MAJOR : PENTA;
  const pool = () => inScale(key, scale, 55, 84);
  // Five voices, each repeating its own short figure on its own cycle.
  const voices = [17.3, 21.1, 25.7, 29.3, 34.9].map((len) => ({ len, notes: [] as number[] }));
  const refill = (v: { notes: number[] }) => { const p = pool(); const a = pickOne(p); v.notes = chance(0.5) ? [a] : [a, p[Math.max(0, Math.min(p.length - 1, p.indexOf(a) + pickOne([-2, -1, 1, 2])))]]; };
  voices.forEach(refill);
  voices.forEach((v, i) => c.every((t) => {
    if (chance(0.15)) refill(v); // slowly mutate
    v.notes.forEach((n, k) => I.piano.play(c, t + k * rnd(0.6, 1.2), n, rnd(3, 5), rnd(0.18, 0.3), bus, { release: 3, pan: rnd(-0.5, 0.5) }));
    return v.len + rnd(-0.4, 0.4);
  }, 1 + i * rnd(2, 5)));
  // Bowed bass on the key note, and a move to a new key every few minutes.
  c.every((t) => { I.bass.play(c, t, 24 + 12 + (key % 12) + (chance(0.3) ? 7 : 0), rnd(5, 7), 0.5, low, { attack: 2, release: 3 }); return rnd(16, 30); }, 4);
  c.every(() => { key = (key + pickOne([5, 7])) % 12; voices.forEach((v) => chance(0.5) && refill(v)); return rnd(150, 240); }, 150);
  // Harp, rarely: a slow rising arpeggio.
  c.every((t) => {
    const p = inScale(key, PENTA, 55, 81); const startI = Math.floor(rnd(0, p.length - 6));
    for (let i = 0; i < 5; i++) I.harp.play(c, t + i * 0.28, p[startI + i], 3, 0.25, bus, { release: 2, pan: -0.3 + i * 0.15 });
    return rnd(40, 90);
  }, rnd(20, 40));
  // A soft violin line that swells in and out, like a slow breath.
  const vb = buses(c, 0.8, 4200, 0.0008);
  c.every((t) => {
    const p = inScale(key, PENTA, 67, 81); let n = pickOne(p);
    for (let i = 0; i < 3; i++) { I.violin.play(c, t + i * 4.5, n, 4.2, 0.35, vb, { attack: 1.6, release: 2.5, pan: 0.25, detune: rnd(-5, 5) }); n = p[Math.max(0, Math.min(p.length - 1, p.indexOf(n) + pickOne([-1, 1, -2])))]; }
    return rnd(45, 80);
  }, rnd(25, 45));
}

/** Strings: a slow chorale for a small string section. Two violin parts hold the chord, a bowed
 * bass holds the root, a solo violin sings above, and a horn or harp joins now and then. */
function stringsRecord(c: Channel, I: ReturnType<typeof ins>) {
  const e = c.eng;
  const sect = buses(c, 0.85, 4800, 0.0009); sect.gain.value = 0.8;
  const solo = buses(c, 0.7, 6500, 0.0012);
  const low = buses(c, 0.6, 1400, 0.0004);
  let key = pickOne([0, 2, 5, 7, 9]); let prog = pickOne(chance(0.5) ? FOLK : JAZZY);
  const len = rnd(6.5, 8.5); // seconds per chord
  const mel = new Melody(71, 88, 16); let bar = 0; let centre = 62;
  c.every((t) => {
    if (bar % 8 === 0 && bar) { prog = pickOne(chance(0.5) ? FOLK : JAZZY); if (chance(0.5)) key = (key + pickOne([5, 7, 2])) % 12; }
    if (bar % 4 === 0) mel.fresh();
    const chord = prog[bar % 4];
    const v = voice(key, chord, centre, true).slice(0, 4); centre = Math.max(58, Math.min(66, Math.round(v.reduce((a, b) => a + b, 0) / v.length)));
    // Section: each note slightly late and slightly out of tune, like real players.
    v.forEach((n, k) => I.violin.play(c, t + rnd(0, 0.25), n, len, 0.32, sect, { attack: rnd(1.2, 2), release: 2.5, pan: -0.5 + k * 0.33, detune: rnd(-7, 7) }));
    I.bass.play(c, t, 36 + ((key + chord[0]) % 12), len, 0.55, low, { attack: 1.2, release: 2.5 });
    if (chance(0.35)) I.horn.play(c, t + 0.4, v[1] - 12, len * 0.9, 0.45, sect, { attack: 1.8, release: 2.5, pan: -0.2 });
    // Solo line: a few long notes from the motif.
    if (bar % 8 >= 2) mel.bar(key, chord, MAJOR, pickOne(['state', 'vary', 'answer', 'rest'])).forEach(([st, n, l]) =>
      I.violin.play(c, t + (st / 16) * len, n, (l / 16) * len * 1.1, 0.42, solo, { attack: 0.5, release: 1.8, pan: 0.2 }));
    if (bar % 4 === 3 && chance(0.6)) { const p = voice(key, prog[(bar + 1) % 4], 72, false); p.forEach((n, i) => I.harp.play(c, t + len - 1.6 + i * 0.22, n, 2.5, 0.3, sect, { release: 2, pan: 0.3 })); }
    bar++;
    return len;
  }, 0.5);
}

/** A night train: the low rumble of the carriage, the clack of wheels over rail joints, and the
 * odd passing signal bell. */
function train(c: Channel) {
  const e = c.eng;
  const rum = e.gain(0.5); e.loop(c, 'brown').connect(e.filter('lowpass', 160)).connect(rum).connect(c.out);
  e.loop(c, 'pink').connect(e.filter('bandpass', 900, 0.6)).connect(e.gain(0.05)).connect(c.out);
  const clack = (t: number, v: number) => { e.burst(t, 0.05, v, 'bandpass', rnd(380, 520), 2.5, c.out, rnd(-0.2, 0.2), 'pink'); e.tone(t, 70, 0.12, v * 0.8, c.out, 'sine', 0.003); };
  let speed = 1;
  c.every((t) => { // a pair of clacks per rail joint: front wheels, then back wheels
    clack(t, rnd(0.35, 0.5)); const v = speed * e.trainSpeed; clack(t + 0.16 / v, rnd(0.28, 0.42));
    return (1.1 + rnd(-0.03, 0.03)) / v;
  }, 0.5);
  c.every((t) => { speed = rnd(0.9, 1.08); rum.gain.setTargetAtTime(rnd(0.4, 0.6), t, 3); return rnd(20, 40); }, 20);
  c.every((t) => { // a crossing bell going past, Doppler-bent
    const g = e.gain(0); g.connect(e.verbIn); g.connect(c.out);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 1.5); g.gain.linearRampToValueAtTime(0, t + 3.5);
    for (let i = 0; i < 12; i++) { const o = e.tone(t + i * 0.28, 980, 0.25, 0.5, g, 'triangle', 0.003); o.frequency.setValueAtTime(i < 6 ? 1010 : 930, t + i * 0.28); }
    return rnd(60, 150);
  }, rnd(25, 60));
}

/** Slow guitar: fingerpicked acoustic guitar with a bowed bass now and then and a flute that comes and goes. */
function guitarRecord(c: Channel, I: ReturnType<typeof ins>) {
  const e = c.eng; vinyl(c, 0.5);
  const bus = buses(c, 0.35, 7000, 0.0008);
  const fl = buses(c, 0.6, 6000, 0.001);
  let key = pickOne([0, 2, 4, 7, 9]); let prog = pickOne(FOLK); const bpm = rnd(64, 76); const step = 60 / bpm / 4;
  const mel = new Melody(69, 88); let bar = 0; let s = 0; let tones: number[] = []; let flute = false;
  // Picking patterns over 16 steps: 'b' = bass note, number = index into the upper chord tones.
  const PATTERNS = [
    ['b', '', 1, '', 'b5', '', 2, '', 'b', '', 1, 2, 'b5', '', 0, ''],
    ['b', '', 0, 1, 2, '', 1, '', 'b5', '', 0, 1, 2, '', 1, ''],
    ['b', '', '', 2, '', '', 'b5', '', 1, '', '', 2, '', '', 0, ''],
  ];
  let pat = pickOne(PATTERNS);
  c.every((t) => {
    if (s === 0) {
      if (bar % 8 === 0) { if (bar % 16 === 0 && bar) { prog = pickOne(FOLK); if (chance(0.4)) key = (key + 5) % 12; } pat = pickOne(PATTERNS); flute = bar % 16 >= 8 && chance(0.7); mel.fresh(); }
      tones = voice(key, prog[bar % 4], 62, false);
      if (flute) mel.bar(key, prog[bar % 4], MAJOR, pickOne(['state', 'vary', 'answer', 'rest'])).forEach(([st, n, len]) => I.flute.play(c, t + st * step, n, step * len, 0.45, fl, { attack: 0.08, release: 0.4 }));
      if (bar % 4 === 0 && chance(0.5)) I.bass.play(c, t, 36 + ((key + prog[bar % 4][0]) % 12), step * 14, 0.35, bus, { attack: 0.6, release: 1.5 });
    }
    const root = 40 + ((key + prog[bar % 4][0] - 4 + 12) % 12);
    const x = pat[s]; const human = rnd(-0.01, 0.015);
    if (x === 'b') I.guitar.play(c, t + human, root, step * 6, 0.5, bus, { release: 0.8, pan: -0.15 });
    else if (x === 'b5') I.guitar.play(c, t + human, root + 7, step * 5, 0.42, bus, { release: 0.8, pan: -0.1 });
    else if (typeof x === 'number') { const up = tones.filter((n) => n > root + 9); const n = up[Math.min(x, up.length - 1)] ?? tones[tones.length - 1]; I.guitar.play(c, t + human, n, step * 5, rnd(0.3, 0.42), bus, { release: 0.8, pan: 0.15 }); }
    if (s % 4 === 2 && bar % 8 >= 4) e.burst(t, 0.06, 0.03, 'highpass', 5000, 0.7, bus, 0.4, 'white', 0.02); // a soft shaker in the second half of each section
    s++; if (s === 16) { s = 0; bar++; }
    return step;
  }, 0.3);
}

/** Lullaby: a music box tune in three-four time over harp, with a flute that hums along. */
function lullabyRecord(c: Channel, I: ReturnType<typeof ins>) {
  const e = c.eng;
  const box = buses(c, 0.55, 3800, 0.0009); box.gain.value = 0.8;
  const bed = buses(c, 0.5, 5000, 0.0006);
  let key = pickOne([0, 2, 5, 7]); let prog = pickOne(FOLK); const beat = 60 / rnd(76, 88);
  const mel = new Melody(76, 91, 12); let bar = 0; let b = 0;
  c.every((t) => {
    const chord = prog[bar % 4];
    if (b === 0) {
      if (bar % 8 === 0) { if (bar && bar % 16 === 0) { prog = pickOne(FOLK); key = (key + pickOne([5, 7, 0])) % 12; } mel.fresh(); }
      // The tune: notes on the beat or the half beat.
      mel.bar(key, chord, chance(0.5) ? PENTA : MAJOR, bar % 8 === 7 ? 'answer' : pickOne(['state', 'state', 'vary'])).forEach(([st, n, len]) =>
        I.xylo.play(c, t + (st / 4) * beat, n, beat * (len / 4), 0.5, box, { release: 1.2, pan: rnd(-0.2, 0.2) }));
      if (bar % 8 >= 4 && chance(0.5)) { const n = voice(key, chord, 76)[0]; I.flute.play(c, t, n, beat * 3, 0.25, bed, { attack: 0.4, release: 1 }); }
      if (bar % 4 === 0 && chance(0.5)) voice(key, chord, 64).slice(0, 2).forEach((n) => I.violin.play(c, t, n, beat * 11, 0.2, bed, { attack: 2, release: 2.5, detune: rnd(-5, 5) }));
    }
    // Harp: root on beat one, then the chord broken upward.
    const v = voice(key, chord, 60, false);
    if (b === 0) I.harp.play(c, t, 48 + ((key + chord[0]) % 12), beat * 3, 0.5, bed, { release: 2, pan: -0.2 });
    else v.slice(b === 1 ? 0 : 1, b === 1 ? 2 : 3).forEach((n, k) => I.harp.play(c, t + k * beat * 0.5, n, beat, 0.32, bed, { release: 1.5, pan: 0.1 * k }));
    b++; if (b === 3) { b = 0; bar++; }
    return beat;
  }, 0.3);
}

// ---------- Late-night jazz ----------
// A piano trio in a small club after midnight: a walking upright bass, brushes and a ride cymbal
// in swing time, piano comping in rootless voicings, and solo lines built from each chord's own
// scale. A muted horn takes the tune now and then. Every few choruses a new tune starts: new
// key, form and tempo. The forms are common jazz harmony (ii-V-I turnarounds, a minor blues
// shape, a ballad, a modal vamp), not any particular song.

type Bar = Chord[]; // one chord for the whole bar, or two for two beats each
const FORMS: Bar[][] = [
  [[[2, 'm9'], [7, 'dom13']], [[0, 'maj9'], [9, 'alt']], [[2, 'm9'], [7, 'dom13']], [[0, 'six9']], [[4, 'm7'], [9, 'alt']], [[2, 'm9'], [7, 'dom13']], [[4, 'm7'], [3, 'dom9']], [[2, 'm9'], [1, 'dom9']]],
  [[[0, 'm9']], [[0, 'm9']], [[5, 'm9']], [[5, 'm9']], [[0, 'm9']], [[8, 'dom9'], [7, 'alt']], [[0, 'm9']], [[2, 'm7b5'], [7, 'alt']]],
  [[[0, 'maj9']], [[4, 'm7b5'], [9, 'alt']], [[2, 'm9']], [[7, 'dom13']], [[5, 'maj9']], [[5, 'm6']], [[4, 'm7'], [9, 'alt']], [[2, 'm9'], [7, 'alt']]],
  [[[2, 'm11']], [[2, 'm11']], [[2, 'm11']], [[2, 'm11']], [[3, 'm11']], [[3, 'm11']], [[2, 'm11']], [[7, 'dom13']]],
  [[[5, 'maj9']], [[5, 'm6']], [[4, 'm7']], [[9, 'alt']], [[2, 'm9']], [[7, 'dom13']], [[0, 'maj9'], [9, 'm7']], [[2, 'm9'], [7, 'alt']]],
];
const CHORD_SCALE: Record<string, number[]> = {
  maj7: [0, 2, 4, 7, 9, 11], maj9: [0, 2, 4, 7, 9, 11], six9: [0, 2, 4, 7, 9], maj: [0, 2, 4, 7, 9],
  m7: [0, 2, 3, 5, 7, 9, 10], m9: [0, 2, 3, 5, 7, 9, 10], m11: [0, 2, 3, 5, 7, 9, 10], m6: [0, 2, 3, 5, 7, 9, 11],
  dom7: [0, 2, 4, 7, 9, 10], dom9: [0, 2, 4, 7, 9, 10], dom13: [0, 2, 4, 7, 9, 10], alt: [0, 1, 3, 4, 6, 8, 10], m7b5: [0, 1, 3, 5, 6, 8, 10],
};

/** A Rhodes-style electric piano, made with two-operator FM: warm when soft, a bell-like bark when hit. */
function ep(c: Channel, t: number, n: number, dur: number, vel: number, dest: AudioNode, pan = 0) {
  const e = c.eng; const ctx = e.ctx; const f = midiHz(n);
  const car = ctx.createOscillator(); car.frequency.value = f;
  const mod = ctx.createOscillator(); mod.frequency.value = f;
  const idx = ctx.createGain(); idx.gain.setValueAtTime(f * (1.2 + vel * 3), t); idx.gain.exponentialRampToValueAtTime(f * 0.25, t + 0.9);
  mod.connect(idx).connect(car.frequency);
  const tine = ctx.createOscillator(); tine.frequency.value = f * 14;
  const ti = ctx.createGain(); ti.gain.setValueAtTime(f * 2 * vel, t); ti.gain.exponentialRampToValueAtTime(1, t + 0.06);
  tine.connect(ti).connect(car.frequency);
  const g = ctx.createGain(); const end = t + dur + 0.6;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * 0.1, t + 0.004);
  g.gain.setTargetAtTime(vel * 0.045, t + 0.01, 0.5); g.gain.setTargetAtTime(0, t + dur, 0.18);
  const p = e.pan(pan); car.connect(g).connect(p).connect(dest);
  for (const o of [car, mod, tine]) { o.start(t); o.stop(end); c.keep(o); }
}

function clubRecord(c: Channel, I: ReturnType<typeof ins>, lounge = false) {
  const e = c.eng; vinyl(c, 0.35);
  const keys = buses(c, 0.32, 5200, 0.0007);
  const solo = buses(c, 0.4, 5600, 0.0008);
  const horn = buses(c, 0.55, 3200, 0.0009); horn.gain.value = 0.9;
  const low = buses(c, 0.08, 1600, 0.0003);
  const kit = e.gain(0.7); kit.connect(e.filter('lowpass', 9000)).connect(c.out); kit.connect(e.gain(0.12)).connect(e.verbIn);

  let key = 0; let form = FORMS[0]; let bpm = 84; let beat = 60 / bpm; let swing = 0.64;
  let chorus = 0; let bar = 0; let b = 0; let choruses = 4; let ballad = false;
  let lead: 'piano' | 'horn' | 'none' = 'none';
  let centre = 62; let voicing: number[] = []; let line = 74; let bassNote = 40;

  const newTune = () => {
    key = pickOne([0, 2, 3, 5, 7, 8, 10]); form = pickOne(FORMS);
    ballad = !lounge && chance(0.3); bpm = lounge ? Math.round(rnd(68, 84)) : ballad ? Math.round(rnd(56, 66)) : Math.round(rnd(76, 108));
    beat = 60 / bpm; swing = lounge ? rnd(0.57, 0.6) : ballad ? 0.6 : rnd(0.62, 0.67); choruses = Math.round(rnd(4, 7)); chorus = 0;
  };
  newTune();
  const chordAt = (barI: number, beatI: number): Chord => { const bb = form[barI % form.length]; return bb.length > 1 && beatI >= 2 ? bb[1] : bb[0]; };
  const eighth = (t: number, n: number) => t + Math.floor(n / 2) * beat + (n % 2 ? beat * swing : 0);
  const near = (pc: number, to: number, lo: number, hi: number) => {
    let n = pc + 12 * Math.round((to - pc) / 12); while (n < lo) n += 12; while (n > hi) n -= 12; return n;
  };

  // The upright bass: a round, plucked note with a soft finger thump. Synthesised, so it can walk anywhere.
  const pluck = (t: number, n: number, len: number, v: number) => {
    const f = midiHz(n);
    const o1 = e.tone(t, f, len, v, low, 'sine', 0.006);
    // Overtones carry the line on small speakers, which can't play the low fundamental.
    e.tone(t, f, len * 0.7, v * 0.55, low, 'triangle', 0.005);
    e.tone(t, f * 2, len * 0.45, v * 0.3, low, 'sine', 0.004);
    e.burst(t, 0.03, v * 0.22, 'bandpass', 700, 1.2, low);
    o1.frequency.setValueAtTime(f * 1.012, t); o1.frequency.exponentialRampToValueAtTime(f, t + 0.05);
  };
  // Brushes and ride.
  const ride = (t: number, v: number) => {
    e.burst(t, rnd(0.35, 0.55), 0.035 * v, 'highpass', 6500, 0.6, kit, 0.25);
    [3150, 4720, 5930].forEach((f, i) => e.tone(t, f * rnd(0.995, 1.005), 0.5 - i * 0.1, 0.006 * v, kit, 'sine', 0.002));
  };
  const swish = (t: number, v: number) => e.burst(t, rnd(0.16, 0.24), 0.07 * v, 'bandpass', rnd(2600, 3600), 0.6, kit, rnd(-0.2, 0), 'pink', 0.03);
  const stir = (t: number) => e.burst(t, beat * 0.9, 0.035, 'bandpass', 2400, 0.5, kit, -0.15, 'pink', beat * 0.35);

  // Comping: Charleston and friends, in eighth-note slots (odd slots are the swung offbeats).
  const COMP = [[0, 3], [3], [1, 6], [0, 5], [3, 6], [2, 7], [0], [5], [1, 4]];
  // Solo line for one bar: a phrase of eighths and quarters that leans on chord tones on the beat.
  const soloBar = (t: number, barI: number, sparse: boolean) => {
    if (chance(sparse ? 0.55 : 0.25)) return; // breathe
    let n = Math.floor(rnd(0, 4)); const end = Math.min(8, n + Math.floor(rnd(sparse ? 3 : 4, 9)));
    while (n < end) {
      const ch = chordAt(barI, Math.floor(n / 2)); const root = (key + ch[0]) % 12;
      const pool = inScale(root, CHORD_SCALE[ch[1]] || MAJOR, 64, 86); const tones = chordTones(key, ch);
      let idx = pool.indexOf(pool.reduce((a, x) => (Math.abs(x - line) < Math.abs(a - line) ? x : a), pool[0]));
      idx = Math.max(0, Math.min(pool.length - 1, idx + pickOne([-1, -1, 1, 1, -2, 2, 1, -1, 3, -3])));
      let note = pool[idx];
      if (n % 2 === 0) { const ct = pool.filter((x) => tones.includes(x % 12)); note = ct.reduce((a, x) => (Math.abs(x - note) < Math.abs(a - note) ? x : a), ct[0] ?? note); }
      if (n % 2 === 1 && chance(0.12)) note += pickOne([-1, 1]); // chromatic passing note
      line = note;
      const last = n === end - 1; const len = last ? beat * rnd(0.8, 1.6) : beat * (n % 2 ? 1 - swing : swing) * 1.05;
      if (lounge) ep(c, eighth(t, n), note, len, (n % 2 ? 0.6 : 0.48) * rnd(0.85, 1.1), solo, 0.2);
      else I.piano.play(c, eighth(t, n), note, len, (n % 2 ? 0.34 : 0.27) * rnd(0.85, 1.1), solo, { release: 0.35, pan: 0.18 });
      n += sparse && chance(0.4) ? 2 : 1;
    }
  };
  // The horn: the tune, in long, soft notes.
  const mel = new Melody(55, 72, 8);
  const hornBar = (t: number, barI: number, mood: 'state' | 'vary' | 'answer' | 'rest') => {
    const ch = chordAt(barI, 0);
    mel.bar(key, ch, CHORD_SCALE[ch[1]] || MAJOR, mood).forEach(([st, n, l]) =>
      I.horn.play(c, eighth(t, st), n, beat * l * 0.5 * 0.95, 0.5 * rnd(0.85, 1.05), horn, { attack: 0.09, release: 0.5, pan: -0.22 }));
  };

  c.every((t) => {
    const ch = chordAt(bar, b); const root = (key + ch[0]) % 12;
    const nextCh = b === 3 || (b === 1 && form[bar % form.length].length > 1) ? chordAt(b === 3 ? bar + 1 : bar, b === 3 ? 0 : 2) : ch;
    const intro = chorus === 0 && bar < 4;
    // Section plan at the top of each chorus.
    if (b === 0 && bar === 0) {
      lead = chorus === 0 ? 'none' : chorus === 1 || chorus === choruses - 1 ? 'horn' : 'piano';
      if (chorus === 1 || chorus === choruses - 1) mel.fresh();
    }
    // Bass: two-feel in the intro and in ballads, walking otherwise.
    const walk = !intro && !ballad && !lounge;
    if (lounge && !intro) {
      // Lounge bass: root on one, the fifth on the and of two, a lean into the next chord on four.
      const nextRoot = (key + nextCh[0]) % 12;
      if (b === 0 || (b === 2 && form[bar % form.length].length > 1)) { bassNote = near(root, bassNote, 31, 50); pluck(t, bassNote, beat * 1.3, 0.16); }
      if (b === 1) pluck(t + beat * swing, near((root + 7) % 12, bassNote, 31, 50), beat * 0.8, 0.12);
      if (b === 3 && chance(0.6)) pluck(t + beat * swing, near(nextRoot, bassNote, 31, 50) + pickOne([-1, 1]), beat * 0.4, 0.11);
    } else if (walk || b % 2 === 0) {
      let n: number;
      const nextRoot = (key + nextCh[0]) % 12;
      if (b === 0 || (b === 2 && form[bar % form.length].length > 1)) n = near(root, bassNote, 31, 50);
      else if ((walk && b === 3) || (walk && b === 1 && nextCh !== ch)) n = near(nextRoot, bassNote, 31, 50) + pickOne([-1, 1, -1, 7 - 12]);
      else n = near(pickOne(chordTones(key, ch).concat([(root + 2) % 12])), bassNote, 31, 50);
      bassNote = n;
      pluck(t, n, walk ? beat * 0.92 : beat * 1.85, (b === 0 ? 0.15 : 0.13) * rnd(0.9, 1.05));
    }
    // Drums: no drums in the intro; brushes on 2 and 4, a ride pattern, a light stir.
    if (!intro && lounge) {
      // Soft kick, a rim click on two and four, a brush shaker on the eighths.
      if (b === 0 || (b === 1 && chance(0.6))) { const at = b === 0 ? t : t + beat * swing; const k = e.tone(at, 90, 0.28, 0.32, kit, 'sine', 0.003); k.frequency.exponentialRampToValueAtTime(46, at + 0.1); }
      if (b % 2 === 1) { e.burst(t, 0.035, 0.12, 'bandpass', 1750, 4, kit, -0.1); e.tone(t, 430, 0.035, 0.05, kit, 'triangle', 0.001); }
      e.burst(t, 0.05, 0.03, 'highpass', 7000, 0.7, kit, 0.3); e.burst(t + beat * swing, 0.04, 0.02, 'highpass', 7500, 0.7, kit, 0.3);
      if (b === 3 && chance(0.25)) stir(t);
    } else if (!intro) {
      const v = ballad ? 0.7 : 1;
      if (ballad) stir(t); else ride(t, b % 2 ? 1 : 0.8);
      if (!ballad && b % 2 === 1 && chance(0.85)) ride(t + beat * swing, 0.55);
      if (b % 2 === 1) { swish(t, v); e.burst(t, 0.03, 0.035, 'bandpass', 5800, 1.5, kit, 0.3); }
      if (b === 0 && chance(0.25)) { const k = e.tone(t, 70, 0.25, 0.18, kit, 'sine', 0.004); k.frequency.exponentialRampToValueAtTime(45, t + 0.1); }
    }
    // Piano: comp each bar, and take a solo in its choruses.
    if (b === 0) {
      const bb = form[bar % form.length];
      const slots = lounge ? pickOne([[0], [0, 5], [0, 3], [1]]) : ballad ? pickOne([[0], [0, 5], [0, 4]]) : pickOne(COMP);
      slots.forEach((s) => {
        const chs = chordAt(bar, Math.floor(s / 2));
        voicing = voice(key, chs, centre); centre = Math.max(57, Math.min(66, Math.round(voicing.reduce((a, x) => a + x, 0) / voicing.length) + pickOne([-1, 0, 1])));
        const long = ballad || lounge || chance(0.25);
        if (lounge) { voicing.forEach((n, k) => ep(c, eighth(t, s) + k * 0.006, n, beat * (s === 0 ? 1.8 : 1.2), 0.3 * rnd(0.85, 1.1), keys, -0.15 + k * 0.1)); return; }
        voicing.forEach((n, k) => I.piano.play(c, eighth(t, s) + k * rnd(0.004, ballad ? 0.04 : 0.012), n, long ? beat * 1.6 : beat * 0.45, (lead === 'piano' ? 0.17 : 0.24) * rnd(0.85, 1.1), keys, { release: 0.5, pan: -0.12 }));
      });
      if (bb.length > 1 && !slots.some((s) => s >= 4) && chance(0.7)) {
        const v2 = voice(key, bb[1], centre); v2.forEach((n) => (lounge ? ep(c, eighth(t, 4), n, beat * 1.4, 0.26, keys) : I.piano.play(c, eighth(t, 4), n, beat * 0.6, 0.15, keys, { release: 0.5, pan: -0.12 })));
      }
      if (lead === 'piano') soloBar(t, bar, ballad);
      if (lead === 'horn') hornBar(t, bar, (['state', 'state', 'vary', 'answer', 'state', 'vary', 'answer', 'rest'] as const)[bar % 8]);
      if (intro && bar === 0) soloBar(t, bar, true);
    }
    // Advance.
    b++;
    if (b === 4) {
      b = 0; bar++;
      if (bar >= form.length) { bar = 0; chorus++; if (chorus >= choruses) newTune(); }
    }
    return beat;
  }, 0.3);
}
