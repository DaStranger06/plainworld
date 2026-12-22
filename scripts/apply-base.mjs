// Makes the built site work under a sub-path, e.g. https://user.github.io/plainworld/.
// Runs after `astro build` and before Pagefind. Does nothing when SITE_URL has no path
// (for example a custom domain), so switching to your own domain later needs no code change.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const url = new URL(process.env.SITE_URL ?? 'https://dastranger06.github.io/plainworld');
const base = url.pathname.replace(/\/+$/, '');
if (!base) { console.log('apply-base: site is at the domain root, nothing to do.'); process.exit(0); }

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const b = esc(base.slice(1));
const origin = esc(url.origin);
const rules = [
  // Absolute URLs built from the origin only (canonical, og:url, sitemap, RSS, JSON-LD).
  [new RegExp(`${origin}/(?!${b}/)`, 'g'), `${url.origin}${base}/`],
  // Root-relative attributes.
  [new RegExp(`(\\s(?:href|data-href|src|action|content|srcset)=")/(?!/|${b}/)`, 'g'), `$1${base}/`],
  // Later candidates in a srcset list ("/a.webp 1x, /b.webp 2x").
  [new RegExp(`(\\d[wx], )/(?!/|${b}/)`, 'g'), `$1${base}/`],
  // CSS url(/...).
  [new RegExp(`url\\(/(?!/|${b}/)`, 'g'), `url(${base}/`],
  // Web manifest and other JSON paths.
  [new RegExp(`("(?:start_url|src|scope)":\\s*")/(?!${b}/)`, 'g'), `$1${base}/`],
  // Vite's hints for scripts that load later ('/' + file), which otherwise ask the domain root and get a 404.
  [/return([`"'])\/\1\+/g, `return$1${base}/$1+`],
  // Pagefind search UI needs to know the base for result links.
  [/new PagefindUI\(\{/g, `new PagefindUI({ baseUrl: '${base}/',`],
];

let changed = 0;
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(html|xml|txt|css|js|webmanifest|json)$/.test(f)) continue;
    const s = readFileSync(p, 'utf8');
    let t = s;
    for (const [re, rep] of rules) t = t.replace(re, rep);
    if (t !== s) { writeFileSync(p, t); changed++; }
  }
})(DIST);
console.log(`apply-base: rewrote ${changed} files for base path ${base}/`);
