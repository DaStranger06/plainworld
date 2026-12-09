// Fetches the latest world headlines from public RSS feeds and writes src/data/wire.json.
// Runs before every build in GitHub Actions (hourly). Only headlines, times and links are kept:
// readers click through to the original outlet. If every feed fails, the old file is kept.
import { writeFile, readFile } from 'node:fs/promises';

// Two lists: world headlines (wire.json) and gadget headlines (gadgets.json: phones, laptops, accessories).
const WORLD = [
  { source: 'BBC News', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { source: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { source: 'The Guardian', url: 'https://www.theguardian.com/world/rss' },
  { source: 'NPR', url: 'https://feeds.npr.org/1004/rss.xml' },
  { source: 'DW', url: 'https://rss.dw.com/rdf/rss-en-world' },
];
const GADGETS = [
  { source: 'GSMArena', url: 'https://www.gsmarena.com/rss-news-reviews.php3' },
  { source: 'The Verge', url: 'https://www.theverge.com/rss/tech/index.xml' },
  { source: 'Android Authority', url: 'https://www.androidauthority.com/news/feed/' },
  { source: '9to5Mac', url: 'https://9to5mac.com/feed/' },
  { source: 'Notebookcheck', url: 'https://www.notebookcheck.net/RSS-Feed-All-Articles-EN.165552.0.html' },
  { source: 'Wired', url: 'https://www.wired.com/feed/category/gear/latest/rss' },
];
const LISTS = [
  { name: 'wire', feeds: WORLD, out: new URL('../src/data/wire.json', import.meta.url) },
  { name: 'gadgets', feeds: GADGETS, out: new URL('../src/data/gadgets.json', import.meta.url) },
];
const MAX_AGE_H = 36;
const LIMIT = 12;
const PER_SOURCE = 3;

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

const tag = (block, name) => {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? decode(m[1]) : '';
};

export function parseFeed(xml, source) {
  const items = [];
  for (const m of xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)) {
    const b = m[0];
    const title = tag(b, 'title');
    let link = tag(b, 'link');
    if (!link) link = (b.match(/<item[^>]*rdf:about="([^"]+)"/i) || [])[1] || '';
    const when = tag(b, 'pubDate') || tag(b, 'dc:date') || tag(b, 'updated');
    const date = when ? new Date(when) : null;
    if (!title || !/^https:\/\//.test(link) || !date || isNaN(date)) continue;
    items.push({ title, url: link.split('?')[0].startsWith('https://www.bbc.') ? link.split('?')[0] : link, source, date: date.toISOString() });
  }
  // Atom feeds (<entry> with <link href="...">), e.g. The Verge.
  for (const m of xml.matchAll(/<entry\b[\s\S]*?<\/entry>/gi)) {
    const b = m[0];
    const title = tag(b, 'title');
    const link = (b.match(/<link\b[^>]*rel="alternate"[^>]*href="([^"]+)"/i) || b.match(/<link\b[^>]*href="([^"]+)"/i) || [])[1] || '';
    const when = tag(b, 'published') || tag(b, 'updated');
    const date = when ? new Date(when) : null;
    if (!title || !/^https:\/\//.test(link) || !date || isNaN(date)) continue;
    items.push({ title, url: link.replace(/&amp;/g, '&'), source, date: date.toISOString() });
  }
  return items;
}

async function run({ name, feeds: FEEDS, out: OUT }) {
  const now = Date.now();
  const all = [];
  let ok = 0;
  for (const f of FEEDS) {
    try {
      const res = await fetch(f.url, { headers: { 'user-agent': 'PlainworldWire/1.0 (+https://dastranger06.github.io/plainworld/)' }, signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const items = parseFeed(await res.text(), f.source)
        .filter((i) => now - Date.parse(i.date) < MAX_AGE_H * 3600e3 && Date.parse(i.date) <= now + 600e3)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, PER_SOURCE);
      all.push(...items);
      ok++;
      console.log(`${name}: ${f.source} ${items.length}`);
    } catch (e) {
      console.warn(`${name}: ${f.source} failed (${e.message})`);
    }
  }
  if (!ok || !all.length) {
    console.warn(`${name}: no feeds reachable, keeping the previous file`);
    try { await readFile(OUT); } catch { await writeFile(OUT, JSON.stringify({ updated: null, items: [] }, null, 2) + '\n'); }
    return;
  }
  const seen = new Set();
  const items = all
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((i) => { const k = i.title.toLowerCase().slice(0, 50); return seen.has(k) ? false : (seen.add(k), true); })
    .slice(0, LIMIT);
  await writeFile(OUT, JSON.stringify({ updated: new Date(now).toISOString(), items }, null, 2) + '\n');
  console.log(`${name}: wrote ${items.length} headlines`);
}

async function main() { for (const l of LISTS) await run(l); }

if (import.meta.url === `file://${process.argv[1]}`) main();
