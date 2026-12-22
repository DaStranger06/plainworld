// Paints the home scenes (art/places.js, painted by art/gouache.js) and the Night Owl room (art/owl*.js) into public/art.
// Run after changing the art: `npm run paint` (everything), `npm run paint winter` (one place, all lights),
// or `npm run paint owl-room`. Uses the preinstalled Playwright Chromium and sharp.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const read = (f) => readFileSync(f, 'utf8');
const SEASONS = { temperate: ['winter', 'spring', 'summer', 'autumn'], bengal: ['grishsho', 'borsha', 'shorot', 'hemonto', 'sheet', 'boshonto'] };
// Three places per season, one a day in turn (src/lib/ambient.ts placeFor): '' is the valley or the village plain.
const PLACES = [...['', 'coast-', 'lake-'].flatMap((v) => SEASONS.temperate.map((s) => v + s)), ...['', 'ghat-'].flatMap((v) => SEASONS.bengal.map((s) => v + s))];
const LIGHTS = ['day', 'golden', 'night'];
const jobs = [];
const places = `${read('art/gouache.js')}\n${read('art/places.js')}`;
PLACES.forEach((p, i) => LIGHTS.forEach((l) => jobs.push({ name: `${p}-${l}`, group: p, dir: 'public/art/scene', w: [1440, 2880], size: [2880, 1440],
  code: `${places}\nconst cx = document.getElementById('scene').getContext('2d'); cx.scale(2, 2); const S = PLACES['${p}']; S.paint(gouache(cx, ${i * 7 + 11}, '${l}', S.look), cx); cx.setTransform(1, 0, 0, 1, 0, 0); finish(cx, 3, 0.05);` })));
// Night Owl room: 1400 x 700 units (200 spare each side of the 1000-unit room), painted at 2x.
const owlLib = ['art/paint.js', 'art/figures.js', 'art/gouache.js'].map(read).join('\n');
// The room gets the same gouache finish as the home scenes (a Kuwahara filter and grain); the front layer is transparent, so it stays as painted.
for (const n of ['owl-room', 'owl-front']) jobs.push({ name: n, group: n, dir: 'public/art', w: [1400, 2800], size: [2800, 1400], code: `${owlLib}\ndocument.getElementById('scene').getContext('2d').scale(2,2);\n{\n${read(`art/${n.replace('-room', '')}.js`)}\n${n === 'owl-room' ? "x.setTransform(1, 0, 0, 1, 0, 0); finish(x, 2, 0.035);" : ''}\n}` });
// Hideout rooms painted the same way (the Cozy room, in day and night light), 960 x 540 units at 2x.
for (const l of ['night', 'day']) jobs.push({ name: `cozy-${l}`, group: 'cozy', dir: 'public/art', w: [960, 1920], size: [1920, 1080], code: `${owlLib}\nglobalThis.COZY_LIGHT = '${l}';\ndocument.getElementById('scene').getContext('2d').scale(2,2);\n{\n${read('art/cozy.js')}\nx.setTransform(1, 0, 0, 1, 0, 0); finish(x, 2, 0.035);\n}` });
for (const l of ['night', 'day']) jobs.push({ name: `study-${l}`, group: 'study', dir: 'public/art', w: [960, 1920], size: [1920, 1080], code: `${owlLib}\nglobalThis.STUDY_LIGHT = '${l}';\ndocument.getElementById('scene').getContext('2d').scale(2,2);\n{\n${read('art/study.js')}\nx.setTransform(1, 0, 0, 1, 0, 0); finish(x, 2, 0.035);\n}` });
for (const l of ['night', 'day']) jobs.push({ name: `lakeside-${l}`, group: 'lake', dir: 'public/art', w: [960, 1920], size: [1920, 1080], code: `${owlLib}\nglobalThis.LAKE_LIGHT = '${l}';\ndocument.getElementById('scene').getContext('2d').scale(2,2);\n{\n${read('art/lake.js')}\nx.setTransform(1, 0, 0, 1, 0, 0); finish(x, 2, 0.035);\n}` });
for (const l of ['night', 'day']) jobs.push({ name: `peace-${l}`, group: 'peace', dir: 'public/art', w: [960, 1920], size: [1920, 1080], code: `${owlLib}\nglobalThis.PEACE_LIGHT = '${l}';\ndocument.getElementById('scene').getContext('2d').scale(2,2);\n{\n${read('art/peace.js')}\nx.setTransform(1, 0, 0, 1, 0, 0); finish(x, 2, 0.035);\n}` });
for (const l of ['night', 'day']) jobs.push({ name: `prayer-${l}`, group: 'prayer', dir: 'public/art', w: [960, 1920], size: [1920, 1080], code: `${owlLib}\nglobalThis.PRAYER_LIGHT = '${l}';\ndocument.getElementById('scene').getContext('2d').scale(2,2);\n{\n${read('art/prayer.js')}\nx.setTransform(1, 0, 0, 1, 0, 0); finish(x, 2, 0.035);\n}` });
// Night train: always night, so one painting, lamp-lit.
jobs.push({ name: 'train-room', group: 'train-room', dir: 'public/art', w: [960, 1920], size: [1920, 1080], code: `${owlLib}\nglobalThis.TRAIN_LIGHT = 'night';\ndocument.getElementById('scene').getContext('2d').scale(2,2);\n{\n${read('art/train.js')}\nx.setTransform(1, 0, 0, 1, 0, 0); finish(x, 2, 0.035);\n}` });
jobs.push({ name: 'sleep-room', group: 'sleep', dir: 'public/art', w: [960, 1920], size: [1920, 1080], code: `${owlLib}\ndocument.getElementById('scene').getContext('2d').scale(2,2);\n{\n${read('art/sleep.js')}\nx.setTransform(1, 0, 0, 1, 0, 0); finish(x, 2, 0.035);\n}` });
jobs.push({ name: 'unwind-room', group: 'unwind', dir: 'public/art', w: [960, 1920], size: [1920, 1080], code: `${owlLib}\ndocument.getElementById('scene').getContext('2d').scale(2,2);\n{\n${read('art/unwind.js')}\nx.setTransform(1, 0, 0, 1, 0, 0); finish(x, 2, 0.035);\n}` });
const only = process.argv.slice(2);
mkdirSync('public/art/scene', { recursive: true });
const browser = await chromium.launch();
for (const j of jobs) {
  if (only.length && !only.includes(j.name) && !only.includes(j.group)) continue;
  const page = await browser.newPage(); // fresh page each time: the scripts declare top-level consts
  page.on('pageerror', (e) => console.error(j.name, e.message));
  await page.setContent(`<canvas id="scene" width="${j.size[0]}" height="${j.size[1]}"></canvas>`);
  await page.addScriptTag({ content: j.code });
  const data = await page.evaluate(() => document.getElementById('scene').toDataURL('image/png'));
  let png = Buffer.from(data.split(',')[1], 'base64');
  // Hideout rooms: bake in the gouache wobble (the #gouache filter in Base.astro, at 2x) that the page
  // used to apply live to the whole room. A live SVG filter held back a phone's first paint by about
  // 2.5 s. An unfiltered copy sits underneath so the edges, where the wobble pulls in nothing, stay filled.
  if (j.dir === 'public/art' && j.size[0] === 1920) {
    const [W, H] = j.size;
    await page.setViewportSize({ width: W, height: H });
    await page.setContent(`<style>html,body{margin:0;background:transparent}</style><svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0225" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7"/></filter><image href="${data}" width="${W}" height="${H}"/><image href="${data}" width="${W}" height="${H}" filter="url(#g)"/></svg>`);
    png = await page.screenshot({ clip: { x: 0, y: 0, width: W, height: H }, omitBackground: true });
  }
  for (const w of j.w) {
    const out = `${j.dir}/${j.name}-${w}.webp`;
    const info = await sharp(png).resize(w).webp({ quality: w > 2000 ? 70 : 76, alphaQuality: 80, effort: 6 }).toFile(out);
    console.log(out, Math.round(info.size / 1024) + ' KB');
  }
  await page.close();
}
await browser.close();
