#!/usr/bin/env node
// Writing check based on unslop (github.com/theclaymethod/unslop, MIT): catches the stock phrases,
// false-drama structures and generic headings that make text read as machine-written.
// Hard hits fail the build. Soft hits are listed as warnings for a human (or Claude) to judge.
// Quotations, code and link URLs are ignored, so quoting someone else's words never fails a build.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadAll } from './lib.mjs';

const HARD = [
  [/—/, 'em-dash (use a comma, colon, full stop or brackets)'],
  [/\b(here'?s the thing|let'?s dive in|dive into|delve|it'?s worth noting|it is worth noting|worth mentioning|let that sink in|full stop\.|make no mistake)\b/i, 'throat-clearing or emphasis crutch'],
  [/\bin today'?s (fast-paced |digital |modern )?(world|age|landscape|era)\b/i, 'throat-clearing opener'],
  [/\b(tapestry|intricate|multifaceted|paramount|garner(s|ed)?|meticulous(ly)?|underscores?|underscored|resonates?|plethora|ever-evolving|game[- ]changer|testament to|nestled|boasts)\b/i, 'AI vocabulary'],
  [/\b(seamless(ly)?|unlock(s|ing)? the (power|potential)|navigate the (complex|ever)|the landscape of)\b/i, 'promotional filler'],
  [/\bnot (just|only|merely) (a|an|about|the) [^.?!]{1,60}[.;,] (it|they|this)('s| is| are)\b/i, 'negative parallelism ("not just X, it is Y")'],
  [/(^|[.!?]\s+)Not because [^.?!]+[.,] (but )?because\b/, 'false-drama contrast ("Not because X, because Y")'],
  [/(^|[.!?]\s+)(The (answer|bottom line|secret|catch|twist|kicker|key takeaway)( is)?[:]|The (answer|secret) is\s*(\*\*|:)|In other words,)/, 'setup-then-reveal'],
];
const SOFT = [
  [/\b(moreover|furthermore|additionally|crucial(ly)?|pivotal|vital|robust|journey|vibrant|leverag(e|es|ing)|utili[sz]e)\b/i, 'formal or AI-favoured word'],
  [/\b(not just|more than just|isn'?t just|is not just)\b/i, 'possible contrastive definition'],
  [/![^\w]*$/m, 'exclamation mark'],
];
const GENERIC_HEADINGS = /^#{2,3}\s+(why (it|this) matters|what happened|overview|introduction|conclusion|final thoughts|the bottom line|key takeaways|in summary|summary)\s*$/im;

// Remove what we must never judge: code, quotations, URLs and markdown link targets.
const clean = (s) =>
  s
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/^>.*$/gm, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/"[^"\n]{0,400}"/g, '""')
    .replace(/“[^”\n]{0,400}”/g, '""');

const errors = [];
const soft = new Map();
const check = (where, text, { headings = true } = {}) => {
  const t = clean(text);
  for (const [re, why] of HARD) {
    const m = t.match(re);
    if (m) errors.push(`${where}: ${why}: "${m[0].trim()}"`);
  }
  if (headings) {
    const h = t.match(GENERIC_HEADINGS);
    if (h) errors.push(`${where}: generic heading "${h[0].trim()}" (name the actual point of the section)`);
  }
  for (const [re, why] of SOFT) if (re.test(t)) soft.set(why, (soft.get(why) ?? 0) + 1);
};

const all = loadAll();
for (const e of [...all.news, ...all.basics]) {
  if (e.error) continue;
  const d = e.data ?? {};
  const where = `${e.kind}/${e.slug}.md`;
  check(where, e.body ?? '');
  // Front matter text readers see: title, description, key points, quiz.
  const fm = [d.title, d.seoTitle, d.description, ...(d.takeaways ?? []), ...(d.quiz ?? []).flatMap((q) => [q.q, q.why, ...(q.options ?? [])])].filter(Boolean);
  check(`${where} (front matter)`, fm.join('\n'), { headings: false });
}

// Interface copy: visible text in pages and components (markup and scripts stripped).
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(join(dir, f.name)) : [join(dir, f.name)]));
for (const file of [...walk('src/pages'), ...walk('src/components'), ...walk('src/layouts')].filter((f) => f.endsWith('.astro'))) {
  const src = readFileSync(file, 'utf8')
    .replace(/^---[\s\S]*?\n---/, ' ')
    .replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ');
  const text = [...src.matchAll(/>([^<>{}]+)</g)].map((m) => m[1]).join('\n');
  check(file, text, { headings: false });
}

if (soft.size) console.warn(`slop  advisory: ${[...soft].map(([k, n]) => `${k} (${n} file(s))`).join('; ')}`);
for (const e of errors) console.error(`slop  ${e}`);
if (errors.length) {
  console.error(`\n${errors.length} writing problem(s). See AUTOPILOT.md "Writing rules". Rewrite the sentence; do not weaken this check.`);
  process.exit(1);
}
console.log('Writing check OK (unslop rules).');
