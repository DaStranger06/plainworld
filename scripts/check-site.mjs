#!/usr/bin/env node
// Post-build audit of dist/: SEO tags, headings, links, structured data, image alts.
// Usage: npm run check:site            (internal checks)
//        npm run check:site -- --external   (also checks every outbound source link; slower)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseHTML } from 'linkedom';
import { ROOT } from './lib.mjs';
import { ideaCards, cardProblems } from '../src/lib/quick-cards.ts';

const DIST = join(ROOT, 'dist');
if (!existsSync(DIST)) { console.error('Run npm run build first.'); process.exit(1); }
const external = process.argv.includes('--external');

const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p); } })(DIST);
const html = files.filter((f) => f.endsWith('.html') && !f.includes('/pagefind/') && !/\/google[0-9a-f]+\.html$/.test(f)); // skip search-engine verification files
const SITE = new URL(process.env.SITE_URL ?? 'https://dastranger06.github.io/plainworld');
const BASE = SITE.pathname.replace(/\/+$/, '');
const exists = (urlPath) => {
  if (BASE && urlPath.startsWith(BASE + '/')) urlPath = urlPath.slice(BASE.length);
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  const p = join(DIST, clean);
  return existsSync(p) && statSync(p).isFile() ? true : existsSync(join(p, 'index.html'));
};

const problems = [];
const outbound = new Map();
const titles = new Map();
const descs = new Map();
const indexable = new Set();

for (const f of html) {
  const page = '/' + relative(DIST, f).replace(/index\.html$/, '');
  const s = readFileSync(f, 'utf8');
  const p = (m) => problems.push(`${page}: ${m}`);
  const title = s.match(/<title>([^<]*)<\/title>/)?.[1];
  const desc = s.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const noindex = /<meta name="robots" content="noindex/.test(s);
  if (!title) p('missing <title>');
  else if (title.length > 70 && !noindex) p(`title is ${title.length} chars (search engines cut at ~60-70)`);
  if (!desc) p('missing meta description');
  const canonical = s.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (!canonical) p('missing canonical');
  else if (!canonical.startsWith(SITE.href.replace(/\/?$/, '/'))) p(`canonical ${canonical} is not on ${SITE.href}`);
  else if (!noindex && page !== '/404.html' && canonical !== SITE.href.replace(/\/?$/, '') + page) p(`canonical ${canonical} does not match the page URL`);
  if (BASE && s.includes(`${BASE}${BASE}/`)) p(`doubled base path ${BASE}${BASE}/`);
  // A site path without the base 404s on GitHub Pages (data-href broke every Hideout painting on 22 Dec 2026).
  if (BASE) { const miss = [...s.matchAll(/\s(?:href|data-href|src|data-src|srcset)="(\/(?!\/)[^"]*)"/g)].map((m) => m[1]).filter((u) => !u.startsWith(BASE + '/') && u !== BASE); if (miss.length) p(`path without the base ${BASE}: ${miss.slice(0, 3).join(', ')}`); }
  if (!noindex && desc && (desc.length < 50 || desc.length > 170)) p(`description is ${desc.length} chars (want 50-170)`);
  const og = s.match(/<meta property="og:image" content="([^"]*)"/)?.[1];
  if (!og) p('missing og:image');
  else if (og.startsWith(SITE.origin) && !exists(new URL(og).pathname)) p(`og:image not built: ${og}`);
  if (!noindex && page !== '/404.html') indexable.add(page);
  if (!/<html lang=/.test(s)) p('missing lang attribute');
  const h1 = (s.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) p(`has ${h1} <h1> elements (want exactly 1)`);
  if (!noindex && page !== '/404.html') {
    if (title) titles.set(title, [...(titles.get(title) ?? []), page]);
    if (desc) descs.set(desc, [...(descs.get(desc) ?? []), page]);
  }
  // Quick read cards are built in the browser, so build them here too: none may be a fragment.
  if (s.includes('data-qc-open')) {
    const prose = parseHTML(s).document.querySelector('.prose');
    for (const c of prose ? ideaCards(prose) : []) for (const e of cardProblems(c)) p(`Quick read card "${c.title}": ${e}`);
  }
  for (const m of s.matchAll(/<img\b[^>]*>/g)) if (!/\salt=/.test(m[0])) p(`image without alt: ${m[0].slice(0, 80)}`);
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let ld; try { ld = JSON.parse(m[1]); } catch { p('invalid JSON-LD'); continue; }
    if (/Article$/.test(ld['@type'] ?? '')) for (const k of ['headline', 'image', 'datePublished', 'dateModified', 'author', 'publisher']) if (!ld[k]) p(`${ld['@type']} JSON-LD missing ${k}`);
  }
  for (const m of s.matchAll(/\shref="([^"]+)"/g)) {
    const href = m[1];
    if (href.startsWith('/') && !href.startsWith('//')) { if (!exists(href)) p(`broken internal link ${href}`); }
    else if (/^https?:/.test(href) && !href.includes(SITE.host)) outbound.set(href, [...(outbound.get(href) ?? []), page]);
  }
}
// Sitemaps: every indexable page is listed (except paginated lists), nothing else is, and every URL exists.
const locs = (f) => existsSync(join(DIST, f)) ? [...readFileSync(join(DIST, f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]) : null;
const sitemap = locs('sitemap-0.xml');
const root = SITE.href.replace(/\/?$/, '');
if (!sitemap) problems.push('sitemap-0.xml missing');
else {
  const listed = new Set(sitemap.map((u) => u.startsWith(root) ? u.slice(root.length) : u));
  for (const u of listed) { if (!u.startsWith('/')) problems.push(`sitemap URL on the wrong host: ${u}`); else if (!exists(u)) problems.push(`sitemap lists missing page ${u}`); else if (!indexable.has(u)) problems.push(`sitemap lists noindex page ${u}`); }
  for (const u of indexable) if (!listed.has(u) && !/\/(page\/)?\d+\/$/.test(u)) problems.push(`indexable page missing from sitemap: ${u}`);
}
for (const u of locs('news-sitemap.xml') ?? ['news-sitemap.xml missing']) if (!u.startsWith(root) || !exists(u.slice(root.length))) problems.push(`news sitemap: bad URL ${u}`);
const robots = existsSync(join(DIST, 'robots.txt')) ? readFileSync(join(DIST, 'robots.txt'), 'utf8') : '';
if (!robots.includes(`Sitemap: ${root}/sitemap-index.xml`)) problems.push('robots.txt does not point to the sitemap');

for (const [t, pages] of titles) if (pages.length > 1) problems.push(`duplicate title "${t}" on ${pages.join(', ')}`);
for (const [d, pages] of descs) if (pages.length > 1) problems.push(`duplicate description on ${pages.join(', ')}`);

if (external) {
  console.log(`Checking ${outbound.size} outbound links...`);
  const urls = [...outbound.keys()];
  const results = await Promise.all(urls.map(async (u) => {
    for (const method of ['HEAD', 'GET']) {
      try {
        const r = await fetch(u, { method, redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; PlainworldLinkCheck/1.0)' } });
        if (r.ok) return [u, r.status];
        if (method === 'GET') return [u, r.status];
      } catch (e) { if (method === 'GET') return [u, e.name]; }
    }
  }));
  for (const [u, status] of results) {
    // 401/403/429 usually mean bot protection, not a dead link; report as a warning.
    if (status === 404 || status === 410) problems.push(`dead source link (${status}) ${u} on ${outbound.get(u)[0]}`);
    else if (status !== 200 && typeof status === 'number' && status >= 400) console.warn(`warn  ${status} ${u}`);
    else if (typeof status !== 'number') console.warn(`warn  ${status} ${u}`);
  }
}

if (problems.length) { for (const x of problems) console.error(`FAIL  ${x}`); console.error(`\n${problems.length} problem(s) in ${html.length} pages.`); process.exit(1); }
console.log(`Site OK: ${html.length} pages checked${external ? `, ${outbound.size} outbound links` : ''}.`);
