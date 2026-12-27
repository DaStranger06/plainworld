// One colour world per game: the field it plays on, on the Arcade page and on its own page.
// Each pair comes from Sanzo Wada's Dictionary of Colour Combinations (combination number noted), never picked by eye.
// `day` / `night` = [ground, ink, card, card ink, accent]. Contrast is checked in tests/games.test.ts.
export type Tones = [ground: string, ink: string, card: string, cardInk: string, accent: string];
export interface World { slug: string; name: string; line: string; day: Tones; night: Tones }

export const WORLDS: World[] = [
  { slug: 'balance', name: 'Balance', line: 'Pile them on, then let go.', // 114 and 151
    day: ['#fcb315', '#111314', '#fff0c4', '#111314', '#064f6e'], night: ['#043a51', '#fff0cf', '#0b516e', '#fff0cf', '#fcb315'] },
  { slug: 'night-sky', name: 'Night sky', line: 'Run a finger over the stars.', // 139
    day: ['#051230', '#dbe5f2', '#12234a', '#dbe5f2', '#ffefae'], night: ['#051230', '#dbe5f2', '#12234a', '#dbe5f2', '#ffefae'] },
  { slug: 'atlas', name: 'Atlas', line: 'Put the dark piece where it belongs.', // 302, the blue a shade deeper
    day: ['#00647f', '#fff6e4', '#fff0d2', '#111314', '#ffe2b5'], night: ['#004a5f', '#fbefd9', '#e9dab9', '#111314', '#fdbf68'] },
  { slug: 'myth-or-fact', name: 'Myth or fact', line: 'Throw it left or right.', // 6
    day: ['#f48067', '#051230', '#fff1e8', '#051230', '#051230'], night: ['#73291f', '#ffe9df', '#f3dfd3', '#051230', '#ffd3c4'] },
  { slug: 'ballpark', name: 'Ballpark', line: 'Slide to your best guess.', // 2
    day: ['#12354e', '#fff3dc', '#1d4763', '#fff3dc', '#f99d1b'], night: ['#0c2536', '#f6ead2', '#163a53', '#f6ead2', '#f99d1b'] },
  { slug: 'quartets', name: 'Quartets', line: 'Three belong together. Tap the odd one out.', // 104
    day: ['#a62c37', '#fff6d6', '#f5ecc2', '#2a0f12', '#f5ecc2'], night: ['#661822', '#f8edca', '#e4d9ae', '#2a0f12', '#f5ecc2'] },
  { slug: 'even-split', name: 'Even split', line: 'Three of each, never three alike side by side.', // 16
    day: ['#a7d4e4', '#1d1512', '#e6f4f9', '#1d1512', '#82241f'], night: ['#1c4858', '#e3f1f6', '#cbe1ea', '#1d1512', '#a7d4e4'] },
  { slug: 'sooner', name: 'Sooner', line: 'Which came first?', // 190
    day: ['#ebd3a2', '#111314', '#fbf2dc', '#111314', '#8c3a10'], night: ['#5c2314', '#f6e6c4', '#ead7ac', '#111314', '#f3b98a'] },
  { slug: 'lighthouse', name: 'Lighthouse', line: 'Hold the lamp to shine.', // 89
    day: ['#40456a', '#fff3dc', '#535981', '#fff3dc', '#ffb84d'], night: ['#262a4a', '#f3e8d2', '#393e63', '#f3e8d2', '#f99d1b'] },
  { slug: 'flicker', name: 'Flicker', line: 'Blink, then tap the building that changed.', // 246
    day: ['#f8b6ba', '#2a0f12', '#fff1ee', '#2a0f12', '#7f2c12'], night: ['#5f2433', '#fde6e5', '#f3dcd9', '#2a0f12', '#f8b6ba'] },
];
export const world = (slug: string) => WORLDS.find((w) => w.slug === slug)!;

const lum = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((t, c, i) => t + c * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/** The site's own colour tokens, repainted for one world. Everything on the page then follows. */
export function tokens([g, ink, card, cardInk, accent]: Tones) {
  const dark = lum(g) < 0.2;
  const mix = (n: number) => `color-mix(in srgb, ${ink} ${n}%, ${g})`;
  return `--paper:${g};--ink:${ink};--ink-2:${mix(92)};--muted:${mix(86)};--line:${mix(34)};--rule:${ink};--paper-2:${mix(10)};--card:${card};--card-ink:${cardInk};` +
    `--card-accent:${contrast(card, accent) >= 4.5 ? accent : cardInk};--kraft:${mix(12)};--accent:${accent};--link:${ink};--focus:${ink};--hl:${mix(18)};--seal:${ink};--seal-ink:${g};--on-accent:${g};--washi:none;` +
    `--ok:${dark ? '#b9d0f5' : '#173b6d'};--live:${dark ? '#ffc0ab' : '#7a2010'};--g-ink:${ink};--g-on:${g};color-scheme:${dark ? 'dark' : 'light'};`;
}
