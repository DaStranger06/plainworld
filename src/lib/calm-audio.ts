// Calm room sound engine. Every sound is made live in the browser with the Web Audio API:
// no audio files, so nothing to license or host, and it never repeats exactly.
// Each sound is a "channel" with its own volume, mixed into one master with a soft reverb.

type Sched = (t: number) => number; // schedules one event at time t, returns the gap until the next

export type SoundId = 'rain' | 'fire' | 'lofi' | 'birds' | 'waves' | 'wind' | 'night' | 'purr';

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pickOne = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];

class Channel {
  out: GainNode;
  vol = 0.7;
  on = false;
  nodes: AudioScheduledSourceNode[] = [];
  scheds: { fn: Sched; next: number }[] = [];
  constructor(public eng: Engine, public build: (c: Channel) => void) {
    this.out = eng.ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(eng.master);
  }
  start() {
    if (this.on) return;
    this.on = true;
    this.build(this);
    const t = this.eng.ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setValueAtTime(this.out.gain.value, t);
    this.out.gain.linearRampToValueAtTime(this.vol, t + 2.5);
  }
  stop() {
    if (!this.on) return;
    this.on = false;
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
  keep<T extends AudioScheduledSourceNode>(n: T) { this.nodes.push(n); return n; }
}

export class Engine {
  ctx: AudioContext;
  master: GainNode;
  verb: ConvolverNode;
  verbIn: GainNode;
  noise: Record<'white' | 'pink' | 'brown', AudioBuffer>;
  ch: Record<SoundId, Channel>;
  timer = 0;

  constructor() {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AC();
    const ctx = this.ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(comp).connect(ctx.destination);
    // Small room reverb from a decaying noise impulse.
    this.verb = ctx.createConvolver();
    const len = ctx.sampleRate * 2.6;
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    this.verb.buffer = ir;
    this.verbIn = ctx.createGain(); this.verbIn.gain.value = 0.5;
    this.verbIn.connect(this.verb).connect(this.master);
    this.noise = { white: this.makeNoise('white'), pink: this.makeNoise('pink'), brown: this.makeNoise('brown') };
    this.ch = {
      rain: new Channel(this, rain), fire: new Channel(this, fire), lofi: new Channel(this, lofi), birds: new Channel(this, birds),
      waves: new Channel(this, waves), wind: new Channel(this, wind), night: new Channel(this, night), purr: new Channel(this, purr),
    };
    this.ch.lofi.vol = 0.55; this.ch.night.vol = 0.4; this.ch.purr.vol = 0.8;
    // One look-ahead scheduler for every event-based sound. Looks 1.5 s ahead so background tabs
    // (where timers slow to once a second) keep playing smoothly.
    this.timer = window.setInterval(() => this.tick(), 100);
  }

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
  pan(p: number) { const s = this.ctx.createStereoPanner(); s.pan.value = p; return s; }

  /** A short burst of noise (drops, crackles, hats, snares). */
  burst(c: Channel, t: number, dur: number, peak: number, type: BiquadFilterType, f: number, q: number, dest: AudioNode, pan = 0, kind: 'white' | 'pink' = 'white') {
    const s = this.ctx.createBufferSource(); s.buffer = this.noise[kind];
    const bf = this.filter(type, f, q); const g = this.gain(0); const p = this.pan(pan);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bf).connect(g).connect(p).connect(dest);
    s.start(t, Math.random() * 6); s.stop(t + dur + 0.05);
  }
  /** A short tone with an envelope. */
  tone(t: number, f: number, dur: number, peak: number, dest: AudioNode, type: OscillatorType = 'sine', attack = 0.005) {
    const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    const g = this.gain(0);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }

  tick() {
    const until = this.ctx.currentTime + 1.5;
    for (const c of Object.values(this.ch)) {
      if (!c.on) continue;
      for (const s of c.scheds) while (s.next < until) { const at = Math.max(s.next, this.ctx.currentTime); s.next = at + Math.max(0.01, s.fn(at)); }
    }
  }

  async resume() { if (this.ctx.state !== 'running') await this.ctx.resume(); }
  set(id: SoundId, on: boolean) { on ? this.ch[id].start() : this.ch[id].stop(); }
  /** Fade everything out over `secs`, then stop. */
  fadeOut(secs: number, done: () => void) {
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t); this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(0, t + secs);
    setTimeout(() => { (Object.keys(this.ch) as SoundId[]).forEach((k) => this.ch[k].stop()); this.master.gain.setValueAtTime(0.9, this.ctx.currentTime + 1.8); done(); }, secs * 1000);
  }
}

// ---------- Sounds ----------

function rain(c: Channel) {
  const e = c.eng;
  e.loop(c, 'pink').connect(e.filter('highpass', 450)).connect(e.filter('lowpass', 6500)).connect(e.gain(0.55)).connect(c.out);
  e.loop(c, 'brown').connect(e.filter('lowpass', 380)).connect(e.gain(0.5)).connect(c.out);
  // Single drops tapping the glass and sill.
  c.every((t) => {
    e.burst(c, t, rnd(0.015, 0.05), rnd(0.03, 0.16), 'bandpass', rnd(1800, 5200), 6, c.out, rnd(-0.8, 0.8));
    return rnd(0.02, 0.16);
  });
  // An occasional heavier drip from the gutter.
  c.every((t) => { e.tone(t, rnd(900, 1400), 0.09, 0.05, c.out, 'sine', 0.002).frequency.exponentialRampToValueAtTime(rnd(1800, 2600), t + 0.06); return rnd(1.2, 3.5); }, 1);
}

function fire(c: Channel) {
  const e = c.eng;
  const roarG = e.gain(0.6);
  e.loop(c, 'brown').connect(e.filter('lowpass', 260)).connect(roarG).connect(c.out);
  e.loop(c, 'white').connect(e.filter('highpass', 3500)).connect(e.gain(0.025)).connect(c.out);
  c.every((t) => { roarG.gain.setTargetAtTime(rnd(0.35, 0.8), t, 0.6); return rnd(0.6, 1.6); });
  // Crackles: mostly single pops, sometimes a quick cluster.
  c.every((t) => {
    const n = Math.random() < 0.2 ? Math.floor(rnd(3, 7)) : 1;
    const p = rnd(-0.4, 0.4);
    for (let i = 0; i < n; i++) e.burst(c, t + i * rnd(0.01, 0.05), rnd(0.004, 0.03), rnd(0.15, 0.6), 'bandpass', rnd(900, 4500), 1.2, c.out, p);
    return -Math.log(Math.random()) * 0.22 + 0.03;
  });
}

function waves(c: Channel) {
  const e = c.eng;
  const lp = e.filter('lowpass', 500); const g = e.gain(0.1);
  e.loop(c, 'pink').connect(lp).connect(g).connect(c.out);
  e.loop(c, 'brown').connect(e.filter('lowpass', 300)).connect(e.gain(0.25)).connect(c.out);
  c.every((t) => {
    const p = rnd(6.5, 11); const peak = rnd(0.55, 0.95);
    g.gain.setTargetAtTime(peak, t, p * 0.16); g.gain.setTargetAtTime(0.08, t + p * 0.45, p * 0.18);
    lp.frequency.setTargetAtTime(rnd(1400, 2400), t, p * 0.16); lp.frequency.setTargetAtTime(420, t + p * 0.45, p * 0.2);
    return p;
  });
}

function wind(c: Channel) {
  const e = c.eng;
  const bp = e.filter('bandpass', 500, 0.9); const g = e.gain(0.8); const p = e.pan(0);
  e.loop(c, 'pink').connect(bp).connect(g).connect(p).connect(c.out);
  c.every((t) => {
    bp.frequency.setTargetAtTime(rnd(220, 950), t, 1.6); bp.Q.setTargetAtTime(rnd(0.6, 3), t, 1.6);
    g.gain.setTargetAtTime(rnd(0.35, 1.6), t, 1.4); p.pan.setTargetAtTime(rnd(-0.6, 0.6), t, 2);
    return rnd(1.5, 3.5);
  });
}

function birds(c: Channel) {
  const e = c.eng;
  const wet = e.gain(0.6); wet.connect(e.verbIn);
  const sing = (t: number) => {
    const p = e.pan(rnd(-0.8, 0.8)); p.connect(c.out); p.connect(wet);
    const kind = pickOne(['tweet', 'trill', 'whistle', 'tweet']);
    if (kind === 'tweet') {
      const n = Math.floor(rnd(2, 6)); const base = rnd(2600, 3800); const up = Math.random() < 0.5;
      for (let i = 0; i < n; i++) {
        const s = t + i * rnd(0.1, 0.16);
        const o = e.tone(s, base, 0.09, 0.17, p);
        o.frequency.exponentialRampToValueAtTime(base * (up ? 1.45 : 0.7), s + 0.07);
      }
      return n * 0.15;
    }
    if (kind === 'trill') {
      const n = Math.floor(rnd(8, 16)); const f = rnd(4200, 5400);
      for (let i = 0; i < n; i++) e.tone(t + i * 0.045, f * (i % 2 ? 1 : 1.08), 0.035, 0.1, p);
      return n * 0.045;
    }
    const f = rnd(1900, 2500);
    e.tone(t, f, 0.32, 0.13, p, 'sine', 0.03);
    e.tone(t + 0.36, f * 0.84, 0.36, 0.11, p, 'sine', 0.03);
    return 0.8;
  };
  c.every((t) => sing(t) + rnd(1.2, 5), 0.3);
  c.every((t) => sing(t) + rnd(3, 9), 2.5);
}

function night(c: Channel) {
  const e = c.eng;
  e.loop(c, 'brown').connect(e.filter('lowpass', 200)).connect(e.gain(0.15)).connect(c.out);
  const cricket = (pan: number, f: number, gap: [number, number]) => {
    const p = e.pan(pan); p.connect(c.out);
    c.every((t) => {
      const n = Math.floor(rnd(3, 5));
      for (let i = 0; i < n; i++) e.tone(t + i * 0.038, f, 0.025, 0.035, p, 'sine', 0.003);
      return rnd(gap[0], gap[1]);
    }, rnd(0, 1));
  };
  cricket(-0.6, 4300, [0.55, 0.8]);
  cricket(0.5, 4700, [0.7, 1.2]);
  // A far-off owl now and then.
  c.every((t) => {
    const p = e.pan(rnd(-0.7, 0.7)); p.connect(e.verbIn);
    e.tone(t, 420, 0.45, 0.05, p, 'sine', 0.06); e.tone(t + 0.6, 400, 0.9, 0.04, p, 'sine', 0.08);
    return rnd(12, 30);
  }, 6);
}

function purr(c: Channel) {
  const e = c.eng;
  const am = e.gain(0); const g = e.gain(0.9);
  e.loop(c, 'brown').connect(e.filter('lowpass', 160)).connect(am).connect(g).connect(c.out);
  const lfo = c.keep(e.ctx.createOscillator()); lfo.frequency.value = 25; lfo.type = 'triangle';
  const depth = e.gain(0.5); lfo.connect(depth).connect(am.gain); am.gain.value = 0.5;
  lfo.start();
  // Breathing in and out: a little quieter and faster on the in-breath.
  c.every((t) => {
    g.gain.setTargetAtTime(0.45, t, 0.25); lfo.frequency.setTargetAtTime(28, t, 0.2);
    g.gain.setTargetAtTime(1, t + 1.3, 0.25); lfo.frequency.setTargetAtTime(23, t + 1.3, 0.2);
    return rnd(3, 3.6);
  });
}

// A slow lofi loop: jazzy seventh chords on a soft electric piano, round bass, dusty drums and vinyl crackle.
// Each bar is generated fresh, so it never repeats exactly.
const PROG = [
  { keys: [53, 57, 60, 64, 67], bass: 41 }, // Fmaj9
  { keys: [52, 55, 59, 62, 66], bass: 40 }, // Em9
  { keys: [50, 53, 57, 60, 64], bass: 38 }, // Dm9
  { keys: [48, 52, 55, 59, 62], bass: 36 }, // Cmaj9
];
const SCALE = [72, 74, 76, 79, 81, 84];

function lofi(c: Channel) {
  const e = c.eng;
  // Tape wow: a slowly wobbling delay bends the pitch of everything a little, like a worn cassette.
  const tape = e.ctx.createDelay(0.1); tape.delayTime.value = 0.012;
  const wow = c.keep(e.ctx.createOscillator()); wow.frequency.value = 0.5; const wowD = e.gain(0.0018); wow.connect(wowD).connect(tape.delayTime); wow.start();
  tape.connect(e.filter('lowpass', 3200)).connect(c.out);
  const keysBus = e.gain(0.9); const keysLp = e.filter('lowpass', 1700); keysBus.connect(keysLp).connect(tape);
  const send = e.gain(0.35); keysLp.connect(send).connect(e.verbIn);
  const drums = e.gain(0.8); drums.connect(e.filter('lowpass', 5000)).connect(tape);
  // Vinyl hiss and crackle.
  e.loop(c, 'pink').connect(e.filter('bandpass', 3000, 0.5)).connect(e.gain(0.025)).connect(c.out);
  c.every((t) => { e.burst(c, t, 0.004, rnd(0.04, 0.2), 'highpass', 2000, 0.7, c.out, rnd(-0.5, 0.5)); return -Math.log(Math.random()) * 0.35; });

  const bpm = 72; const step = 60 / bpm / 4; const swing = step * 0.18;
  let i = 0;
  const note = (t: number, n: number, dur: number, peak: number) => {
    for (const [type, mult, g] of [['sine', 1, 1], ['triangle', 2, 0.12]] as const) {
      const o = e.ctx.createOscillator(); o.type = type; o.frequency.value = midi(n) * mult;
      const env = e.gain(0);
      env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(peak * g, t + 0.012);
      env.gain.setTargetAtTime(peak * g * 0.35, t + 0.05, 0.5); env.gain.setTargetAtTime(0, t + dur, 0.25);
      o.connect(env).connect(keysBus); o.start(t); o.stop(t + dur + 1.5);
    }
  };
  c.every((t) => {
    const s = i % 16; const bar = Math.floor(i / 16); const chord = PROG[bar % 4];
    const at = t + (s % 2 ? swing : 0);
    // Keys: the chord on the downbeat, sometimes pushed early, with a gentle strum.
    if (s === 0 || (s === 10 && Math.random() < 0.35)) {
      chord.keys.forEach((n, k) => note(at + k * rnd(0.008, 0.025), n, s === 0 ? step * 9 : step * 5, s === 0 ? 0.085 : 0.06));
    }
    // Melody: a few soft notes from the pentatonic scale in half the bars.
    if (bar % 4 >= 2 && s % 2 === 0 && Math.random() < 0.22) note(at, pickOne(SCALE), step * 3, 0.06);
    // Bass.
    if (s === 0 || (s === 8 && Math.random() < 0.6) || (s === 14 && Math.random() < 0.3)) {
      e.tone(at, midi(chord.bass + (s === 14 ? 7 : 0)), step * (s === 0 ? 7 : 3), 0.32, tape, 'sine', 0.01);
    }
    // Drums.
    if (s === 0 || s === 7 || (s === 10 && Math.random() < 0.7)) {
      const o = e.tone(at, 115, 0.38, 0.75, drums, 'sine', 0.002); o.frequency.exponentialRampToValueAtTime(42, at + 0.12);
    }
    if (s === 4 || s === 12) { e.burst(c, at, 0.2, 0.35, 'bandpass', 1700, 0.8, drums); e.tone(at, 190, 0.08, 0.15, drums, 'triangle', 0.002); }
    if (s % 2 === 0 || Math.random() < 0.15) e.burst(c, at, s % 4 === 2 ? 0.06 : 0.03, s % 4 === 2 ? 0.1 : 0.05, 'highpass', 7500, 0.7, drums, 0.25);
    i++;
    return step;
  }, 0.2);
}
