// Play along with the band (Night Owl): four short original tunes over common chord patterns, and the
// eight notes a visitor gets for each. The eight come from a five-note (pentatonic) scale that sits
// over every chord in the tune, so nobody can hit a clashing key. The names, chords and form are
// ours to use: chord patterns like the twelve-bar blues belong to everyone.
// Everything here is plain data and maths, so tests/jam.test.ts can check it.

export type Feel = 'blues' | 'minor' | 'ballad' | 'bossa';
export type Tune = {
  id: string; name: string; kind: string; feel: Feel; bpm: number;
  /** One chord a bar. */
  form: string[];
  /** The eight notes, low to high, as MIDI numbers in the piano's register. */
  notes: number[];
};

export const TUNES: Tune[] = [
  { id: 'tram', name: 'Last Tram Home', kind: 'Slow blues in F', feel: 'blues', bpm: 72,
    form: ['F7', 'Bb7', 'F7', 'F7', 'Bb7', 'Bb7', 'F7', 'F7', 'C7', 'Bb7', 'F7', 'C7'],
    notes: [65, 68, 70, 72, 75, 77, 80, 82] },
  { id: 'pavement', name: 'Wet Pavement', kind: 'Late and minor, in D', feel: 'minor', bpm: 80,
    form: ['Dm7', 'Dm7', 'Gm7', 'Dm7', 'Bbmaj7', 'Am7', 'Dm7', 'Am7'],
    notes: [62, 65, 67, 69, 72, 74, 77, 79] },
  { id: 'cup', name: 'Second Cup', kind: 'A ballad in B flat', feel: 'ballad', bpm: 63,
    form: ['Bbmaj7', 'Gm7', 'Cm7', 'F9sus', 'Dm7', 'Gm7', 'Cm7', 'F9sus'],
    notes: [58, 60, 62, 65, 67, 70, 72, 74] },
  { id: 'umbrella', name: 'Paper Umbrella', kind: 'Bossa in C', feel: 'bossa', bpm: 112,
    form: ['Cmaj7', 'Cmaj7', 'Am7', 'Am7', 'Dm7', 'Dm7', 'G9sus', 'G9sus'],
    notes: [60, 62, 64, 67, 69, 72, 74, 76] },
];

export const INSTRUMENTS = ['piano', 'bass', 'sax', 'brushes'] as const;
export type Inst = (typeof INSTRUMENTS)[number];

const PC: Record<string, number> = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const NAMES = Object.keys(PC);
const TYPES: Record<string, number[]> = { '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], '9sus': [0, 5, 7, 10, 2] };

/** A chord symbol as its root and its notes, all as pitch classes (0 is C). */
export function chord(sym: string) {
  const m = sym.match(/^([A-G]b?)(.+)$/); const type = m && TYPES[m[2]];
  if (!m || !type) throw new Error(`unknown chord ${sym}`);
  const root = PC[m[1]];
  return { root, steps: type, pcs: type.map((s) => (root + s) % 12) };
}
/** The chord as people write it, with real flat signs. */
export const pretty = (sym: string) => sym.replace(/^([A-G])b/, '$1♭');
export const noteName = (midi: number) => NAMES[midi % 12].replace('b', '♭');
/** Which of the tune's eight notes belong to a chord: the ones that sound like home while it lasts. */
export const homeNotes = (t: Tune, sym: string) => { const { pcs } = chord(sym); return t.notes.map((n, i) => (pcs.includes(n % 12) ? i : -1)).filter((i) => i >= 0); };

/** The register each instrument plays the eight notes in. */
export const SHIFT: Record<Inst, number> = { piano: 0, bass: -24, sax: -12, brushes: 0 };

/** Seconds in one time round the form. */
export const lengthOf = (t: Tune) => (t.form.length * 4 * 60) / t.bpm;

/** One played note as a single number for the room's shared message, and back again. */
export const encode = (tune: number, inst: number, n: number) => tune * 64 + inst * 16 + n;
export const decode = (v: number) => ({ tune: v >> 6, inst: (v >> 4) & 3, n: v & 15 });

/**
 * The memory game: the band plays a phrase and you play it back; get it right and it grows by a note.
 * Phrases move by small steps, because tunes do and leaps are harder to remember. Nothing is timed
 * and nothing is lost: a miss plays the same phrase again, and a second miss makes it a note shorter.
 */
export class Copycat {
  phrase: number[] = []; at = 0; misses = 0; top: number; rnd: () => number;
  constructor(top = 8, rnd: () => number = Math.random) { this.top = top; this.rnd = rnd; this.grow(); this.grow(); }
  private grow() {
    const last = this.phrase[this.phrase.length - 1];
    if (last === undefined) { this.phrase.push(1 + Math.floor(this.rnd() * 5)); return; }
    const moves = [-2, -1, 1, 2].map((d) => last + d).filter((n) => n >= 0 && n < 8);
    this.phrase.push(moves[Math.floor(this.rnd() * moves.length)]);
  }
  play(n: number): 'more' | 'grew' | 'done' | 'again' | 'shorter' {
    if (n !== this.phrase[this.at]) {
      this.at = 0; this.misses++;
      if (this.misses >= 2 && this.phrase.length > 2) { this.phrase.pop(); this.misses = 0; return 'shorter'; }
      return 'again';
    }
    if (++this.at < this.phrase.length) return 'more';
    this.at = 0; this.misses = 0;
    if (this.phrase.length >= this.top) return 'done';
    this.grow(); return 'grew';
  }
}
