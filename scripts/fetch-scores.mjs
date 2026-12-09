// Bakes a snapshot of live and recent scores into src/data/scores.json at build time (hourly in GitHub Actions).
// The scores page shows this first, then refreshes from the Worker every minute in the reader's browser.
// If the source is unreachable, the previous file is kept.
import { writeFile, readFile } from 'node:fs/promises';
import { collectScores, collectFixtures } from '../worker/src/scores.js';

const OUT = new URL('../src/data/scores.json', import.meta.url);
const data = await collectScores().catch((e) => ({ error: e.message, matches: [] }));
if (!data.matches?.length) {
  console.warn(`scores: nothing fetched (${data.error ?? `${data.failed} sources failed`}), keeping the previous file`);
  try { await readFile(OUT); } catch { await writeFile(OUT, JSON.stringify({ updated: null, matches: [] }, null, 2) + '\n'); }
} else {
  await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
  console.log(`scores: wrote ${data.matches.length} matches (${data.failed} sources failed)`);
}

// Fixtures for the next 7 days (Scores page, "Fixtures" view).
const FIX = new URL('../src/data/fixtures.json', import.meta.url);
const fx = await collectFixtures().catch((e) => ({ error: e.message, matches: [] }));
if (!fx.matches?.length) {
  console.warn(`fixtures: nothing fetched (${fx.error ?? `${fx.failed} sources failed`}), keeping the previous file`);
  try { await readFile(FIX); } catch { await writeFile(FIX, JSON.stringify({ updated: null, matches: [] }, null, 2) + '\n'); }
} else {
  await writeFile(FIX, JSON.stringify(fx, null, 2) + '\n');
  console.log(`fixtures: wrote ${fx.matches.length} upcoming games (${fx.failed} sources failed)`);
}
