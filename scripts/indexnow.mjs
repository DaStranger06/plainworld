#!/usr/bin/env node
// Tells Bing, Yandex, Seznam and other IndexNow engines about new or changed articles right after a deploy.
// Usage: git diff --name-only A B | node scripts/indexnow.mjs
// Google does not use IndexNow; it finds new posts through the sitemaps in Search Console.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';

const KEY = 'db192b7d387c7180b6263bcb471ba97a'; // public by design; the same value is in public/db192b7d387c7180b6263bcb471ba97a.txt
const site = (process.env.SITE_URL ?? 'https://dastranger06.github.io/plainworld').replace(/\/+$/, '');
const changed = readFileSync(0, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const urls = [...new Set(changed.flatMap((f) => {
  const m = f.match(/^src\/content\/(news|basics)\/([a-z0-9-]+)\.md$/);
  return m && existsSync(join(ROOT, f)) ? [`${site}/${m[1]}/${m[2]}/`] : [];
}))];
if (!urls.length) { console.log('indexnow: no article changes to submit.'); process.exit(0); }
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(site).host, key: KEY, keyLocation: `${site}/${KEY}.txt`, urlList: urls }),
  signal: AbortSignal.timeout(20000),
}).catch((e) => ({ ok: false, status: e.name }));
console.log(`indexnow: ${res.status} for ${urls.length} URL(s)`);
for (const u of urls) console.log('  ' + u);
