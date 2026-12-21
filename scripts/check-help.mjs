// Flags help-line entries in src/data/help.json that were last checked more than 90 days ago.
// Run by the weekly "Help lines check" workflow, which fails (and so emails the repo owner) when any
// entry is stale. Fix: re-check the number on the provider's own site, then update "checked".
import { readFileSync } from 'node:fs';
const HELP = JSON.parse(readFileSync(new URL('../src/data/help.json', import.meta.url), 'utf8'));
const now = Date.now();
const old = (d) => (now - new Date(`${d}T00:00:00Z`).getTime()) / 864e5 > 90;
const stale = [];
if (old(HELP.worldwide.checked)) stale.push(`worldwide: ${HELP.worldwide.name}`);
for (const [cc, list] of Object.entries(HELP.countries)) for (const s of list) if (old(s.checked)) stale.push(`${cc}: ${s.name} (checked ${s.checked}, source ${s.source})`);
if (stale.length) {
  console.error(`Help lines not checked in 90 days:\n- ${stale.join('\n- ')}`);
  process.exit(1);
}
console.log('Help lines: every entry checked within 90 days.');
