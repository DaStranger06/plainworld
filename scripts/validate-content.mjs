#!/usr/bin/env node
// Quality gate for every article. The build fails if any check fails, so nothing broken or duplicated can be published.
import { loadAll, words, shingles, jaccard, titleWords } from './lib.mjs';

const NEWS_CATS = ['world', 'politics', 'economy', 'technology', 'gadgets', 'science', 'research', 'curious', 'climate', 'health', 'culture', 'sport'];
const BASICS_CATS = ['tech-and-coding', 'money', 'health-and-safety', 'home-and-practical', 'science-and-nature', 'society-and-world', 'life-and-work'];
const BANNED = [/example\.(com|org)\//i, /ONE OR TWO SENTENCES/, /NAME THE (EVENT|CONSEQUENCE)|Background: NAME IT/, /lorem ipsum/i, /\bTODO\b/, /\bTBD\b/, /as an ai (language )?model/i, /\[insert/i, /I cannot browse/i];
const MAX_BODY_SIMILARITY = 0.25; // share of identical 5-word phrases
const MAX_TITLE_SIMILARITY = 0.75;

const all = loadAll();
const errors = [];
const warnings = [];
// Drafts are checked too, but their problems are warnings so they never block a build.
const err = (e, msg) => (e.data?.draft ? warnings : errors).push(`${e.kind}/${e.slug}.md: ${msg}${e.data?.draft ? ' (draft)' : ''}`);
const warn = (e, msg) => warnings.push(`${e.kind}/${e.slug}.md: ${msg}`);
const slugs = { news: new Set(all.news.map((e) => e.slug)), basics: new Set(all.basics.map((e) => e.slug)) };

for (const e of [...all.news, ...all.basics]) {
  const d = e.data;
  if (e.error) { err(e, e.error); continue; }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug)) err(e, 'file name must be lowercase-words-with-hyphens');
  if (e.slug.length > 80) err(e, 'file name (URL slug) longer than 80 characters');
  if (!d.title || d.title.length < 10 || d.title.length > 110) err(e, `title must be 10-110 chars (is ${d.title?.length ?? 0})`);
  if (d.title && d.title.length > 60 && !d.seoTitle) err(e, 'title is over 60 chars, so add a seoTitle of 65 chars or fewer for search results');
  if (d.seoTitle && d.seoTitle.length > 65) err(e, 'seoTitle must be 65 chars or fewer');
  if (!d.description || d.description.length < 50 || d.description.length > 170) err(e, `description must be 50-170 chars (is ${d.description?.length ?? 0})`);
  if (!d.pubDate || isNaN(new Date(d.pubDate))) err(e, 'pubDate missing or invalid');
  else if (new Date(d.pubDate).getTime() > Date.now() + 36 * 3600e3) warn(e, 'pubDate is in the future; it will stay hidden until then');
  if (d.updatedDate && new Date(d.updatedDate) < new Date(d.pubDate)) err(e, 'updatedDate is before pubDate');
  if (!Array.isArray(d.tags) || d.tags.length < 1 || d.tags.length > 8) err(e, 'needs 1-8 tags');
  for (const re of BANNED) if (re.test(e.body) || re.test(JSON.stringify(d))) err(e, `contains banned placeholder text ${re}`);
  if (/^#\s/m.test(e.body)) err(e, 'body must not contain an H1 (the title is the H1); start sections at ##');
  const sources = d.sources ?? [];
  for (const s of sources) {
    if (!s?.url || !/^https:\/\//.test(s.url)) err(e, `source has missing or non-https url: ${s?.title}`);
    if (!s?.publisher || !s?.title) err(e, `source missing title or publisher: ${s?.url}`);
  }
  const urls = sources.map((s) => s.url);
  if (new Set(urls).size !== urls.length) err(e, 'duplicate source URLs');

  // internal links must resolve
  for (const m of e.body.matchAll(/\]\((\/(news|basics)\/([a-z0-9-]+)\/?[^)]*)\)/g)) {
    const [, href, kind, slug] = m;
    if (slug === 'category' || slug === 'rss') continue;
    if (!slugs[kind].has(slug)) err(e, `broken internal link ${href}`);
  }
  const wc = words(e.body).length;

  if (e.kind === 'news') {
    if (!NEWS_CATS.includes(d.category)) err(e, `category must be one of ${NEWS_CATS.join(', ')}`);
    if (sources.length < 2) err(e, 'news needs at least 2 sources');
    if (new Set(sources.map((s) => s.publisher)).size < 2) err(e, 'news sources must come from at least 2 different publishers');
    if (!Array.isArray(d.takeaways) || d.takeaways.length < 3 || d.takeaways.length > 5) err(e, 'news needs 3-5 takeaways');
    if (wc < 450) err(e, `news body too short (${wc} words, min 450)`);
    for (const b of d.basics ?? []) if (!slugs.basics.has(b)) err(e, `links to missing basics guide "${b}"`);
    if (!(d.basics ?? []).length) warn(e, 'no related basics guide linked');
    if (!d.illustration) warn(e, 'no illustration set; a default for the subject will be used');
    if (!/^##\s/m.test(e.body)) err(e, 'news body needs ## section headings');
  } else {
    if (!BASICS_CATS.includes(d.category)) err(e, `category must be one of ${BASICS_CATS.join(', ')}`);
    if (!d.timeToLearn) err(e, 'basics needs timeToLearn');
    if (!Array.isArray(d.youWillLearn) || d.youWillLearn.length < 3) err(e, 'basics needs 3-6 youWillLearn items');
    if (wc < 600) err(e, `basics body too short (${wc} words, min 600)`);
    for (const r of d.related ?? []) if (!slugs.basics.has(r)) err(e, `related guide "${r}" does not exist`);
    if (!sources.length) warn(e, 'basics guide has no sources or further reading');
    if (!d.illustration) warn(e, 'no illustration set; a default for the subject will be used');
    if (d.quiz) {
      if (!Array.isArray(d.quiz) || d.quiz.length < 3 || d.quiz.length > 5) err(e, 'quiz needs 3-5 questions');
      for (const [i, q] of (d.quiz ?? []).entries()) {
        const n = `quiz question ${i + 1}`;
        if (!q?.q || !Array.isArray(q.options) || q.options.length < 2 || q.options.length > 4) err(e, `${n} needs q and 2-4 options`);
        else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) err(e, `${n} answer must be the index (0-based) of one of its options`);
        else if (new Set(q.options.map((o) => String(o).trim().toLowerCase())).size !== q.options.length) err(e, `${n} has duplicate options`);
        if (!q?.why || String(q.why).length < 8) err(e, `${n} needs a short "why" explaining the answer`);
      }
      const first = (d.quiz ?? []).map((q) => q.answer);
      if (first.length >= 3 && first.every((a) => a === first[0])) warn(e, 'quiz answers are all in the same position; vary them');
    }
  }
}

// Search snippets: titles and descriptions must be unique site-wide.
const seen = new Map();
for (const e of [...all.news, ...all.basics]) {
  if (e.error || e.data?.draft) continue;
  for (const [k, v] of [['title', e.data.seoTitle ?? e.data.title], ['description', e.data.description]]) {
    const key = `${k}:${String(v ?? '').trim().toLowerCase()}`;
    if (seen.has(key)) err(e, `same ${k} as ${seen.get(key)}`);
    else seen.set(key, `${e.kind}/${e.slug}`);
  }
  for (const m of e.body.matchAll(/<img\b[^>]*>/g)) if (!/\salt="[^"]{3,}"/.test(m[0])) err(e, `image without useful alt text: ${m[0].slice(0, 60)}`);
  for (const m of e.body.matchAll(/!\[([^\]]*)\]\(/g)) if (m[1].trim().length < 3) err(e, 'markdown image without alt text');
  const linksOut = /\]\(\/(news|basics)\/[a-z0-9-]+\/?\)/.test(e.body) || (e.kind === 'basics' && (e.data.related ?? []).length > 0);
  if (!linksOut) warn(e, 'no internal link to another Plainworld article');
}

// Uniqueness: no near-duplicate titles or bodies anywhere on the site.
const entries = [...all.news, ...all.basics].filter((e) => !e.error);
const sh = new Map(entries.map((e) => [e, shingles(e.body)]));
for (let i = 0; i < entries.length; i++) {
  for (let j = i + 1; j < entries.length; j++) {
    const a = entries[i], b = entries[j];
    const tj = jaccard(titleWords(a.data.title), titleWords(b.data.title));
    if (tj >= MAX_TITLE_SIMILARITY) err(a, `title too similar to ${b.kind}/${b.slug} (${tj.toFixed(2)})`);
    const bj = jaccard(sh.get(a), sh.get(b));
    if (bj >= MAX_BODY_SIMILARITY) err(a, `body too similar to ${b.kind}/${b.slug} (${bj.toFixed(2)})`);
  }
}

const noQuiz = all.basics.filter((e) => !e.error && !e.data?.draft && !e.data?.quiz).length;
if (noQuiz) warnings.push(`${noQuiz} basics guide(s) have no "Check yourself" quiz yet (add \`quiz:\` to the frontmatter)`);

for (const w of warnings) console.warn(`warn  ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`ERROR ${e}`);
  console.error(`\n${errors.length} error(s). Fix them before publishing.`);
  process.exit(1);
}
console.log(`Content OK: ${all.news.length} news, ${all.basics.length} basics, ${warnings.length} warning(s).`);
