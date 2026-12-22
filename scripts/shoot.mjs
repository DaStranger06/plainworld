#!/usr/bin/env node
// Screenshots of the built site, phone and desktop, light and dark, so a visual change is looked at before it ships.
// Usage: npm run build && npm run shoot            (key pages)
//        npm run shoot -- /basics/ /games/flicker/ (only these paths)
// PW_CHANNEL=chrome uses your installed Chrome instead of Playwright's own.
// Fails on script errors, broken local files and pages that scroll sideways. Needs Playwright (preinstalled in cloud sessions).
import { createServer } from 'node:http';
import { readFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// require() and not import: cloud sessions expose Playwright globally, which import cannot see.
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, 'dist');
const OUT = join(ROOT, '.shots');
if (!existsSync(DIST)) { console.error('Run npm run build first.'); process.exit(1); }
const BASE = new URL(process.env.SITE_URL ?? 'https://dastranger06.github.io/plainworld').pathname.replace(/\/+$/, '');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.xml': 'application/xml', '.mp3': 'audio/mpeg' };

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  // Only under the base path, like the live site: serving the root too hid wrong addresses (PR 115).
  if (!path.startsWith(BASE + '/')) { res.writeHead(404).end('not found'); return; }
  let file = resolve(DIST, '.' + path.slice(BASE.length));
  if (file !== DIST && !file.startsWith(DIST + sep)) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;

const first = async (dir) => `/${dir}/${(await readdir(join(ROOT, 'src/content', dir))).filter((f) => f.endsWith('.md')).sort()[0].replace(/\.md$/, '')}/`;
const args = process.argv.slice(2);
const paths = args.length ? args : ['/', '/news/', await first('news'), '/basics/', await first('basics'), '/games/', '/scores/', '/gadgets/', '/calm/', '/hangout/', '/ask/', '/search/', '/saved/', '/about/'];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
const problems = [];
for (const [size, viewport] of [['phone', { width: 390, height: 844 }], ['desktop', { width: 1280, height: 900 }]]) {
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ viewport, colorScheme: theme, reducedMotion: 'reduce' });
    // The site picks light or dark by the sun unless told otherwise, so tell it.
    await context.addInitScript((t) => { try { localStorage.setItem('pw-theme', t); } catch {} }, theme);
    for (const path of paths) {
      const page = await context.newPage();
      const where = `${path} (${size}, ${theme})`;
      page.on('pageerror', (e) => problems.push(`${where}: script error: ${e.message}`));
      page.on('response', (r) => { if (r.url().startsWith(origin) && r.status() >= 400) problems.push(`${where}: ${r.status()} ${r.url().slice(origin.length)}`); });
      await page.goto(origin + BASE + path, { waitUntil: 'load' });
      await page.waitForTimeout(500);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 1) problems.push(`${where}: scrolls sideways by ${over}px`);
      await page.screenshot({ path: join(OUT, `${path.replace(/^\/|\/$/g, '').replaceAll('/', '_') || 'home'}-${size}-${theme}.png`), fullPage: true });
      await page.close();
    }
    await context.close();
  }
}
await browser.close();
server.close();
console.log(`${paths.length * 4} screenshots in .shots/. Open them and look before merging.`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
