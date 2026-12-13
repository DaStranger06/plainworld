// Paints the home page scenes (art/scene-*.js) into public/art/*.webp.
// Run after changing the art: `npm run paint`. Uses the preinstalled Playwright Chromium and sharp.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const lib = ['art/paint.js', 'art/figures.js'].map((f) => readFileSync(f, 'utf8')).join('\n');
const scenes = { day: 'art/scene-day.js', night: 'art/scene-night.js' };
mkdirSync('public/art', { recursive: true });
const browser = await chromium.launch();
for (const [name, file] of Object.entries(scenes)) {
  const page = await browser.newPage(); // fresh page each time: the scene scripts declare top-level consts
  await page.setContent('<canvas id="scene" width="2880" height="1440"></canvas>');
  await page.addScriptTag({ content: `${lib}\ndocument.getElementById('scene').getContext('2d').scale(2,2);\n${readFileSync(file, 'utf8')}` });
  const data = await page.evaluate(() => document.getElementById('scene').toDataURL('image/png'));
  const png = Buffer.from(data.split(',')[1], 'base64');
  for (const w of [1440, 2880]) {
    const out = `public/art/${name}-${w}.webp`;
    const info = await sharp(png).resize(w).webp({ quality: 78, alphaQuality: 80, effort: 6 }).toFile(out);
    console.log(out, Math.round(info.size / 1024) + ' KB');
  }
}
await browser.close();
