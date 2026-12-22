// Morse code, shared by Lighthouse and the Arcade page.
export const MORSE: Record<string, string> = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
export const pretty = (c: string) => c.replace(/\./g, '·').replace(/-/g, '−');
export const decode = (s: string) => Object.keys(MORSE).find((k) => MORSE[k] === s) ?? '?';
/** A press shorter than this is a dot, longer is a dash; a rest longer than GAP ends the letter. */
export const DASH = 220, GAP = 650;

/** Short words to send. */
export const WORDS = 'SOS SEA STAR MOON SHIP HELLO LIGHT NIGHT WAVE HOME TIDE CALM TEA SUN RAIN CAT BOAT GULL SAND FISH LAMP WIND SAIL ROPE CREW PORT DOCK SALT REEF BELL MIST SNOW LEAF BOOK SONG BREAD MUSIC RIVER CLOUD BEACH CORAL WHALE SHELL OTTER OCEAN STORM PEACE SMILE THANKS FRIEND'.split(' ');
