// Tiny client-side store for "saved" and "learned" lists. Lives only in the visitor's browser.
export type Item = { url: string; title: string; desc: string; kind: string; cat: string; at?: number };
type ListName = 'saved' | 'learned';
const KEY = (n: ListName) => `pw-${n}`;

// Store paths without the site's base folder so lists survive a domain change.
export const base = (): string => (document.querySelector<HTMLAnchorElement>('a.brand')?.pathname ?? '/').replace(/\/$/, '');
export const norm = (url: string) => { const b = base(); return b && url.startsWith(b + '/') ? url.slice(b.length) : url; };

export function getList(n: ListName): Item[] {
  try { const v = JSON.parse(localStorage.getItem(KEY(n)) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
function setList(n: ListName, list: Item[]) { try { localStorage.setItem(KEY(n), JSON.stringify(list)); } catch { /* storage off */ } }
export const hasItem = (n: ListName, url: string) => getList(n).some((i) => i.url === norm(url));
export function toggleItem(n: ListName, item: Item): boolean {
  const url = norm(item.url);
  const list = getList(n);
  if (list.some((i) => i.url === url)) { setList(n, list.filter((i) => i.url !== url)); return false; }
  setList(n, [{ ...item, url, at: Date.now() }, ...list].slice(0, 500));
  return true;
}
export function removeItem(n: ListName, url: string) { setList(n, getList(n).filter((i) => i.url !== url)); }
export const href = (url: string) => base() + url;
