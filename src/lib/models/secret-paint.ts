// Two people agree a colour in public (How encryption works). The paint version of Diffie-Hellman key exchange:
// everyone sees the yellow and the two mixes, nobody sees the two private colours or the final one.
export const YELLOW = '#f4c022';
export const PAINTS = [
  { name: 'blue', hex: '#2456b8' }, { name: 'red', hex: '#c01f45' }, { name: 'violet', hex: '#6d3fa8' },
  { name: 'teal', hex: '#0f7f86' }, { name: 'pink', hex: '#e0559a' }, { name: 'sky blue', hex: '#4f9fe0' },
] as const;

/** How much of each paint is in a puddle: yellow, your colour, the website's colour. Always adds up to 1. */
export type Recipe = [number, number, number];
export const PLAIN: Recipe = [1, 0, 0];
export const YOURS: Recipe = [1 / 2, 1 / 2, 0];
export const THEIRS: Recipe = [1 / 2, 0, 1 / 2];
export const SECRET: Recipe = [1 / 3, 1 / 3, 1 / 3];
/** What a snoop on the open table can pour from. */
export const SEEN: Recipe[] = [PLAIN, YOURS, THEIRS];

/** Pour equal cups from the pots a snoop can reach. `cups[i]` counts pours from SEEN[i]. */
export function pour(cups: number[]): Recipe {
  const all = cups.reduce((a, b) => a + b, 0) || 1;
  return [0, 1, 2].map((k) => SEEN.reduce((sum, pot, i) => sum + pot[k] * cups[i], 0) / all) as Recipe;
}

const toLight = (hex: string) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const toHex = (light: number[]) => '#' + light.map((c) => Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0')).join('');

/** Paint soaks up light, so mixes multiply (a weighted geometric mean) and go darker, unlike mixing coloured lamps. */
export function colour(recipe: Recipe, you: string, site: string): string {
  const parts = [YELLOW, you, site].map(toLight);
  return toHex([0, 1, 2].map((ch) => Math.exp(recipe.reduce((sum, w, i) => sum + w * Math.log(Math.max(parts[i][ch], 0.004)), 0))));
}
/** A step between two colours, for the stirring. */
export const between = (a: string, b: string, k: number) => { const x = toLight(a), y = toLight(b); return toHex(x.map((c, i) => c + (y[i] - c) * k)); };

/** Distance between two colours as the eye sees it (OKLab). About 0.02 is just visible. */
export function apart(a: string, b: string): number {
  const lab = (hex: string) => {
    const [r, g, v] = toLight(hex);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * v), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * v), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * v);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const p = lab(a), q = lab(b);
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
/** The closest a snoop can get to the secret colour, over every sensible way of pouring. */
export function closest(you: string, site: string): number {
  const want = colour(SECRET, you, site); let best = 9;
  for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) for (let y = 0; y <= 4; y++) if (a + b + y) best = Math.min(best, apart(want, colour(pour([y, a, b]), you, site)));
  return best;
}
/** Colours the website may pick: ones where the snoop's best try still looks plainly wrong. */
export const partners = (you: string) => PAINTS.filter((p) => p.hex !== you && closest(you, p.hex) >= 0.058);

/** A puddle outline: a circle with a slow wobble, so it reads as spilt paint. */
export function puddle(r: number, seed: number): string {
  const n = 10, at = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, d = r * (1 + 0.045 * Math.sin(a * 2 + seed) + 0.035 * Math.sin(a * 3 + seed * 2.3)); return [Math.cos(a) * d, Math.sin(a) * d]; });
  const f = (v: number) => v.toFixed(1), p = (i: number) => at[(i + n) % n];
  return `M${f(p(0)[0])} ${f(p(0)[1])}` + at.map((_, i) => { const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (d[0] - b[0]) / 6)} ${f(c[1] - (d[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; }).join('') + 'Z';
}
