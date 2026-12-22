// Record sleeves for the Hangout jukebox. Each record gets an original cover drawn here in the
// spirit of mid-century jazz sleeves: flat inks, one bold shape, big condensed type set off-centre.
// These are our own drawings; no real album art is copied.
import type { Cover } from '../data/hangout-music';

const SHAPES: Record<Cover['motif'], (c: Cover) => string> = {
  // a big moon half-eaten by a red bar
  moon: (c) => `<circle cx="78" cy="40" r="30" fill="${c.b}"/><rect x="0" y="52" width="120" height="14" fill="${c.a}"/><circle cx="20" cy="22" r="3" fill="${c.ink}"/>`,
  // stacked bars of different lengths, like a horn section
  bars: (c) => [14, 30, 46, 62].map((y, i) => `<rect x="${10 + i * 6}" y="${y}" width="${[96, 70, 84, 52][i]}" height="10" fill="${i % 2 ? c.b : c.a}"/>`).join(''),
  // a scatter of dots on a slant
  dots: (c) => Array.from({ length: 14 }, (_, i) => `<circle cx="${14 + ((i * 37) % 96)}" cy="${12 + i * 4.6}" r="${3 + ((i * 7) % 9)}" fill="${i % 3 ? c.a : c.b}"/>`).join(''),
  // a desert mesa under a low sun
  mesa: (c) => `<circle cx="34" cy="38" r="18" fill="${c.a}"/><path d="M0 70 L22 52 H58 L66 44 H92 L104 58 L120 58 V120 H0 Z" fill="${c.b}"/>`,
  // piano keys running off the edge
  keys: (c) => Array.from({ length: 9 }, (_, i) => `<rect x="${i * 14 - 4}" y="0" width="12" height="70" fill="${c.b}"/>`).join('') + Array.from({ length: 6 }, (_, i) => `<rect x="${i * 20 + 6}" y="0" width="8" height="44" fill="${c.ink}"/>`).join(''),
  // concentric rings, off-centre
  rings: (c) => [44, 34, 24, 14].map((r, i) => `<circle cx="80" cy="42" r="${r}" fill="${i % 2 ? c.b : c.a}"/>`).join(''),
  // three neon sine lines
  wave: (c) => [24, 38, 52].map((y, i) => `<path d="M-4 ${y} q15 -14 30 0 t30 0 t30 0 t30 0 t30 0" fill="none" stroke="${i === 1 ? c.b : c.a}" stroke-width="4"/>`).join(''),
  // venetian-blind stripes with a figure-shaped gap of light
  stripes: (c) => Array.from({ length: 9 }, (_, i) => `<rect x="0" y="${i * 8}" width="120" height="4" fill="${c.b}"/>`).join('') + `<rect x="62" y="0" width="22" height="72" fill="${c.a}" opacity="0.9"/>`,
  // a grid of squares with one lit window
  grid: (c) => Array.from({ length: 15 }, (_, i) => `<rect x="${10 + (i % 5) * 20}" y="${8 + Math.floor(i / 5) * 20}" width="14" height="14" fill="${i === 7 ? c.a : c.b}"/>`).join(''),
  // a palm leaf fan and a sun
  palm: (c) => `<circle cx="86" cy="30" r="16" fill="${c.b}"/>` + Array.from({ length: 7 }, (_, i) => { const a = -1.5 + i * 0.22; return `<path d="M30 74 L${30 + Math.cos(a) * 52} ${74 + Math.sin(a) * 52}" stroke="${c.a}" stroke-width="7" stroke-linecap="round"/>`; }).join(''),
  // a night sky and one gold star
  stars: (c) => Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 53) % 116 + 2}" cy="${(i * 29) % 62 + 4}" r="${i % 4 ? 0.9 : 1.6}" fill="${c.ink}" opacity="0.7"/>`).join('') + `<path d="M84 14 l4 10 l11 1 l-8 7 l3 11 l-10 -6 l-10 6 l3 -11 l-8 -7 l11 -1 z" fill="${c.a}"/>`,
  // a stemmed glass with a slice of light through it
  glass: (c) => `<path d="M52 12 H108 L84 46 V66 H98 V72 H62 V66 H76 V46 Z" fill="${c.b}"/><path d="M60 22 H100 L80 46 Z" fill="${c.a}"/>`,
  // three players: a tall one, a wide one, a small one
  three: (c) => `<rect x="14" y="10" width="14" height="60" fill="${c.a}"/><rect x="36" y="34" width="44" height="36" fill="${c.ink}"/><rect x="88" y="50" width="20" height="20" fill="${c.b}"/>`,
  // the back of a cat looking out at a window
  cat: (c) => `<rect x="14" y="8" width="92" height="50" fill="${c.b}"/><path d="M70 66 C62 66 60 46 66 38 L64 24 L71 30 H79 L86 24 L84 38 C90 46 88 66 80 66 Z" fill="${c.a}"/><path d="M82 64 q20 2 18 -14" fill="none" stroke="${c.a}" stroke-width="5" stroke-linecap="round"/><rect x="8" y="64" width="104" height="5" fill="${c.a}"/>`,
  // a fire escape: steps going up
  steps: (c) => [0, 1, 2, 3, 4].map((i) => `<rect x="${12 + i * 20}" y="${62 - i * 12}" width="20" height="8" fill="${i % 2 ? c.a : c.ink}"/><rect x="${28 + i * 20}" y="${50 - i * 12}" width="4" height="20" fill="${c.b}"/>`).join(''),
  // a striped café awning
  awning: (c) => Array.from({ length: 6 }, (_, i) => `<path d="M${6 + i * 18} 14 h18 v34 a9 9 0 0 1 -18 0 z" fill="${i % 2 ? c.b : c.a}"/>`).join('') + `<rect x="2" y="10" width="116" height="5" fill="${c.ink}"/>`,
  // a crown cut from two colours
  crown: (c) => `<path d="M20 64 L12 18 L38 42 L60 10 L82 42 L108 18 L100 64 Z" fill="${c.a}"/><rect x="20" y="56" width="80" height="9" fill="${c.b}"/>`,
};

/** A square sleeve, 120 units, as an SVG string. `title` is set big in the lower part. */
export function sleeve(c: Cover, title: string, label = '') {
  const long = title.length > 11;
  const size = long ? 20 : 26;
  const lines = long ? wrap(title, 12) : [title];
  const y0 = 120 - 12 - (lines.length - 1) * (size * 0.92);
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`
    + `<rect width="120" height="120" fill="${c.bg}"/>`
    + SHAPES[c.motif](c)
    + `<g font-family="'Big Shoulders Display', 'Arial Narrow', sans-serif" font-weight="800" fill="${c.ink}">`
    + lines.map((l, i) => `<text x="8" y="${(y0 + i * size * 0.92).toFixed(1)}" font-size="${size}" letter-spacing="-0.3">${esc(l)}</text>`).join('')
    + (label ? `<text x="112" y="${(y0 - size - 2).toFixed(1)}" font-size="8" font-weight="700" text-anchor="end" opacity="0.8">${esc(label)}</text>` : '')
    + `</g></svg>`;
}

/** The paper label in the middle of the record on the platter. */
export function label(c: Cover) {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="${c.bg}"/>`
    + `<g transform="translate(-10 -10) scale(1)" opacity="0.95"><clipPath id="lc"><circle cx="60" cy="60" r="50"/></clipPath><g clip-path="url(#lc)">${SHAPES[c.motif](c)}</g></g>`
    + `<circle cx="50" cy="50" r="3.2" fill="#0d0a0c"/></svg>`;
}

function wrap(s: string, n: number) {
  const out: string[] = []; let line = '';
  for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > n && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); }
  if (line) out.push(line);
  return out.slice(0, 3);
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** The house band's sleeve: generated live on your device, so it gets a hand-lettered look of its own. */
export const HOUSE_COVER: Cover = { bg: '#f1e8d4', ink: '#1d1a22', a: '#c8402e', b: '#1d1a22', motif: 'keys' };
