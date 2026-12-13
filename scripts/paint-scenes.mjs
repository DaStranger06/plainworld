// Paints the home page scenes (art/scene-*.js) into public/art/*.webp.
// Run after changing the art: `npm run paint`. Uses the preinstalled Playwright Chromium and sharp.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const lib = ['art/paint.js', 'art/figures.js'].map((f) => readFileSync(f, 'utf8')).join('\n');
const SEASONS = ['grishsho', 'borsha', 'shorot', 'hemonto', 'sheet', 'boshonto'];
const seasons = readFileSync('art/seasons.js', 'utf8');
const scenes = { day: readFileSync('art/scene-day.js', 'utf8'), night: readFileSync('art/scene-night.js', 'utf8') };
// Night Owl room: 1400 x 700 units (200 spare each side of the 1000-unit room), painted at 2x.
const ROOMS = { 'owl-room': 'art/owl.js', 'owl-front': 'art/owl-front.js' };
for (const [n, f] of Object.entries(ROOMS)) scenes[n] = readFileSync(f, 'utf8');
for (const s of SEASONS) scenes[s] = `${seasons}\nconst x = document.getElementById('scene').getContext('2d'); SCENES.${s}(x, painter(x, ${SEASONS.indexOf(s) + 41}));`;
const only = process.argv.slice(2);
mkdirSync('public/art', { recursive: true });
const browser = await chromium.launch();
for (const [name, code] of Object.entries(scenes)) {
  if (only.length && !only.includes(name)) continue;
  const page = await browser.newPage(); // fresh page each time: the scene scripts declare top-level consts
  const room = name in ROOMS; const [cw, ch] = room ? [2800, 1400] : [2880, 1440];
  await page.setContent(`<canvas id="scene" width="${cw}" height="${ch}"></canvas>`);
  await page.addScriptTag({ content: `${lib}\ndocument.getElementById('scene').getContext('2d').scale(2,2);\n${code}` });
  const data = await page.evaluate(() => document.getElementById('scene').toDataURL('image/png'));
  const png = Buffer.from(data.split(',')[1], 'base64');
  for (const w of room ? [1400, 2800] : [1440, 2880]) {
    const out = `public/art/${name}-${w}.webp`;
    const info = await sharp(png).resize(w).webp({ quality: 78, alphaQuality: 80, effort: 6 }).toFile(out);
    console.log(out, Math.round(info.size / 1024) + ' KB');
  }
}
await browser.close();
