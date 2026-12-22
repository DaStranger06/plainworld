// Big numbers as people say them: 20000000000000000 reads as "20 quadrillion".
export const BIG = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion'];
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const sup = (n: number) => String(n).split('').map((d) => SUP[+d]).join('');
export const sig = (n: number) => (n >= 100 ? Math.round(n) : n >= 10 ? Math.round(n * 10) / 10 : Math.round(n * 100) / 100).toString();
export function words(v: number): string {
  if (v < 1000) return v < 10 ? sig(v) : Math.round(v).toLocaleString('en-GB');
  const e = Math.floor(Math.log10(v) / 3);
  if (e === 1) return Math.round(v).toLocaleString('en-GB');
  if (e < BIG.length) return `${sig(v / 10 ** (e * 3))} ${BIG[e]}`;
  const p = Math.floor(Math.log10(v));
  return `${sig(v / 10 ** p)} × 10${sup(p)}`;
}
/** A guess on a powers-of-ten scale, rounded to two figures, as a person would say it. */
export const val = (p: number) => { const v = 10 ** p, k = 10 ** (Math.floor(p) - 1); return Math.max(1, Math.round(v / k) * k); };
