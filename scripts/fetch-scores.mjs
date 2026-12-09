// Bakes a snapshot of live and recent scores into src/data/scores.json at build time (hourly in GitHub Actions).
// The scores page shows this first, then refreshes from the Worker every minute in the reader's browser.
// If the source is unreachable, the previous file is kept.
import { writeFile, readFile } from 'node:fs/promises';
import { collectScores } from '../worker/src/scores.js';

const OUT = new URL('../src/data/scores.json', import.meta.url);
const data = await collectScores().catch((e) => ({ error: e.message, matches: [] }));
if (!data.matches?.length) {
  console.warn(`scores: nothing fetched (${data.error ?? `${data.failed} sources failed`}), keeping the previous file`);
  try { await readFile(OUT); } catch { await writeFile(OUT, JSON.stringify({ updated: null, matches: [] }, null, 2) + '\n'); }
} else {
  await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
  console.log(`scores: wrote ${data.matches.length} matches (${data.failed} sources failed)`);
}
