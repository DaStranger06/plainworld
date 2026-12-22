// Scales and chords for the keyboard in the music theory guide. Notes are MIDI numbers: 60 is middle C.
export type Mode = 'major' | 'minor';
export const STEPS: Record<Mode, number[]> = { major: [2, 2, 1, 2, 2, 2, 1], minor: [2, 1, 2, 2, 1, 2, 2] };
export const isBlack = (n: number) => [1, 3, 6, 8, 10].includes(n % 12);
// The usual name for each key, sharp or flat, so that every scale uses each letter once.
const ROOTS: Record<Mode, string[]> = {
  major: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
  minor: ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'],
};
const NATURAL: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const rootName = (root: number, mode: Mode) => ROOTS[mode][root % 12];

/** Eleven white keys are shown. Lower roots start the picture on C, higher ones on the F below, so a whole scale always fits. */
export const lowest = (root: number) => (root <= 5 ? 60 : 53);
export const COUNT = 19;
export const midi = (root: number) => (root <= 5 ? 60 : 48) + root;

export function scale(root: number, mode: Mode): { n: number; name: string }[] {
  const first = rootName(root, mode), letters = 'CDEFGAB', at = letters.indexOf(first[0]); let n = midi(root);
  return [0, ...STEPS[mode]].map((s, i) => {
    n += s; const letter = letters[(at + i) % 7], d = ((n - NATURAL[letter]) % 12 + 18) % 12 - 6;
    return { n, name: letter + (d === 1 ? '♯' : d === -1 ? '♭' : '') };
  });
}
/** Root, third and fifth. */
export const triad = (root: number, mode: Mode) => [0, 2, 4].map((i) => scale(root, mode)[i]);

export const LOOP = [{ deg: 0, num: 'I', feel: 'home' }, { deg: 4, num: 'V', feel: 'pulls away' }, { deg: 5, num: 'vi', feel: 'the sad one' }, { deg: 3, num: 'IV', feel: 'leans back towards home' }];
/** A chord of the major key, its notes folded into the keys on show. */
export function chordIn(root: number, deg: number) {
  const s = scale(root, 'major'), low = lowest(root), high = low + (root <= 5 ? 17 : 18);
  const notes = [0, 2, 4].map((k) => { const x = s[(deg + k) % 7]; let n = x.n + (deg + k >= 7 ? 12 : 0); while (n > high) n -= 12; return { n, name: x.name }; });
  return { name: s[deg].name + ([1, 2, 5].includes(deg) ? 'm' : deg === 6 ? '°' : ''), notes };
}
export const hertz = (n: number) => 440 * 2 ** ((n - 69) / 12);
