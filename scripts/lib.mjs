import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { parse } from 'yaml';

export const ROOT = new URL('..', import.meta.url).pathname;
export const DIRS = { news: join(ROOT, 'src/content/news'), basics: join(ROOT, 'src/content/basics') };

export function readEntry(file) {
  const raw = readFileSync(file, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { file, slug: basename(file, '.md'), error: 'missing frontmatter block', data: {}, body: raw };
  let data;
  try { data = parse(m[1]) ?? {}; } catch (e) { return { file, slug: basename(file, '.md'), error: `bad YAML: ${e.message}`, data: {}, body: m[2] }; }
  return { file, slug: basename(file, '.md'), data, body: m[2] };
}

export function loadAll() {
  const out = { news: [], basics: [] };
  for (const [kind, dir] of Object.entries(DIRS)) {
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) out[kind].push({ kind, ...readEntry(join(dir, f)) });
  }
  return out;
}

export const words = (s) => s.replace(/```[\s\S]*?```/g, ' ').replace(/[#>*_`\[\]()|-]/g, ' ').toLowerCase().split(/\s+/).filter(Boolean);

export function shingles(text, n = 5) {
  const w = words(text);
  const set = new Set();
  for (let i = 0; i + n <= w.length; i++) set.add(w.slice(i, i + n).join(' '));
  return set;
}

export function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

const STOP = new Set('a an the of to in on for and or is are was be with how what why as at by from its it this that you your'.split(' '));
export const titleWords = (t) => new Set(String(t).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w)));
