// Light or dark. By default the page follows the visitor's own daylight: light while the sun is up, dark after dusk.
// A choice of "always light" or "always dark" stays until they change it; it lives in this browser only ('pw-theme').
// The script in Base.astro's head applies the same rule before the first paint, so pages never flash the wrong mode.
import type { Light } from './sun';

export type Pick = 'light' | 'dark' | null;
const KEY = 'pw-theme';
let sky: Light | '' = '';

export function getPick(): Pick {
  try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; } catch { return null; }
}
export function setPick(p: Pick) {
  try { p ? localStorage.setItem(KEY, p) : localStorage.removeItem(KEY); } catch {}
  paintTheme(sky || (document.documentElement.dataset.light as Light) || 'day', p);
}
/** Set the page's mode from the sky, or from the visitor's own choice when there is one. */
export function paintTheme(light: Light, pick: Pick = getPick()) {
  sky = light;
  const root = document.documentElement; const next = pick ?? (light === 'night' ? 'dark' : 'light');
  if (root.dataset.theme === next) { barColour(); return; }
  const first = !root.dataset.theme;
  const go = () => { root.dataset.theme = next; barColour(); };
  if (first || document.hidden || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { go(); return; }
  root.classList.add('mode-fade');
  const vt = document.startViewTransition(go);
  vt.ready.catch(() => {});
  vt.finished.finally(() => root.classList.remove('mode-fade'));
}
/** The phone's own bar takes the page's colour, so a light page never sits under a dark bar. */
function barColour() {
  const set = () => { const c = getComputedStyle(document.body).backgroundColor; document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => { m.content = c; }); };
  set(); setTimeout(set, 1300); // rooms in the Hideout ease their colour in over 1.2 s
}
