// Finds the Wikipedia passages that actually answer a question, so the AI model answers from facts
// instead of guessing. Free: Wikipedia's public API, at most 5 requests per question.
// The Ask page (src/pages/ask.astro) also uses keywords() and hasKeyword() to find related guides.

const UA = 'PlainworldAsk/1.1 (https://dastranger06.github.io/plainworld/; ask service)';
const API = 'https://en.wikipedia.org/w/api.php';

const STOP = new Set(('a an the and or but of to in on at by for from with about into over under as is are was were be been being am ' +
  'do does did done doing have has had can could should would will shall may might must i me my we our you your it its they them ' +
  'their he she his her this that these those there here what which who whom whose when where why how much many ' +
  'please tell explain define meaning mean means describe give know want need get way ways some any very really just also than then ' +
  'make makes made use used using work works happen happens thing things').split(' '));

export function stem(w) {
  return w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, '').slice(0, 7);
}

// Short words must match whole: "cats" once matched "catch" and offered a bug zapper story.
export function hasKeyword(text, q) {
  const have = (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).map(stem);
  return keywords(q).map(stem).some((k) => k.length >= 3 && have.some((w) => w === k || (k.length >= 5 && w.startsWith(k)) || (w.length >= 5 && k.startsWith(w))));
}

export function keywords(q) {
  return q.toLowerCase().replace(/[^\p{L}\p{N}\s'-]+/gu, ' ').split(/\s+/).map((w) => w.replace(/^'+|'+$/g, ''))
    .filter((w) => w && !STOP.has(w));
}

// What kind of answer the question wants, so sentences holding that kind of fact score higher.
export function wants(q) {
  const s = q.toLowerCase();
  if (/\bhow (many|much|long|far|old|big|tall|fast|hot|cold|heavy|deep|high)\b|\bwhat (percentage|percent|number)\b/.test(s)) return 'number';
  if (/\bwhen\b|\bwhat (year|date|century)\b/.test(s)) return 'date';
  if (/\bwhere\b/.test(s)) return 'place';
  if (/\bwho\b/.test(s)) return 'person';
  return 'any';
}

export function sentences(text) {
  return text.replace(/\n=+[^=\n]+=+\n/g, '\n').split(/\n+/)
    .flatMap((para) => para.match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g) || [])
    .map((s) => s.trim()).filter((s) => s.length > 25 && s.length < 600);
}

export function scoreSentence(s, stems, want) {
  const words = s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const have = [...new Set(words.map(stem))];
  let hit = 0;
  // A key matches a word with the same stem, or one starting with it ("adult" ~ "adulthood").
  for (const k of stems) if (have.some((w) => w === k || (k.length >= 4 && w.startsWith(k)) || (w.length >= 4 && k.startsWith(w)))) hit++;
  if (!hit) return 0;
  let score = hit / stems.length;
  if (want === 'number' && /\d/.test(s)) score += 0.35;
  if (want === 'date' && /\b(1[0-9]{3}|20[0-9]{2}|century|BC|AD|BCE|CE)\b/.test(s)) score += 0.35;
  if (want === 'person' && /\b[A-Z][a-z]+ [A-Z][a-z]+/.test(s)) score += 0.15;
  return score;
}

// Best sentences in their original order, plus the article's opening section, which usually holds the main point.
export function bestPassages(text, q, max = 8) {
  const all = sentences(text.slice(0, 60000));
  const stems = [...new Set(keywords(q).map(stem))];
  if (!all.length) return [];
  if (!stems.length) return all.slice(0, max);
  const want = wants(q);
  const ranked = all.map((s, i) => ({ s, i, v: scoreSentence(s, stems, want) - i * 0.0005 }))
    .filter((x) => x.v > 0).sort((a, b) => b.v - a.v).slice(0, max - 1);
  const lead = sentences(text.split(/\n=+[^=\n]+=+/)[0].slice(0, 2000)).length;
  const keep = new Set([...Array(Math.max(1, lead)).keys(), ...ranked.map((x) => x.i)]);
  return [...keep].sort((a, b) => a - b).map((i) => all[i]).filter(Boolean);
}

async function wiki(params) {
  const url = API + '?' + new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } });
  if (!r.ok) throw new Error('wikipedia ' + r.status);
  return r.json();
}

const article = async (title) => {
  const page = (await wiki({ action: 'query', prop: 'extracts', explaintext: '1', redirects: '1', titles: title })).query?.pages?.[0];
  return page?.extract ? page : null;
};

// Returns up to 2 articles with the passages closest to the question. `titles` are the articles the AI model
// named for the question's meaning. Word search is only the backup: it matches names, so "How do I stop
// procrastinating?" used to find an app called Stop Procrastinating.
export async function wikiContext(q, titles = []) {
  let pages = (await Promise.all(titles.slice(0, 2).map((t) => article(t).catch(() => null)))).filter(Boolean);
  if (!pages.length) {
    const found = await wiki({ action: 'query', list: 'search', srsearch: keywords(q).join(' ') || q, srlimit: '2', srprop: '' });
    pages = (await Promise.all((found.query?.search || []).map((x) => article(x.title)))).filter(Boolean);
  }
  return pages.filter((p, i) => pages.findIndex((o) => o.title === p.title) === i).map((p, i) => ({
    title: p.title,
    text: bestPassages(p.extract, q, i ? 5 : 10).join(' '),
    url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(p.title.replace(/ /g, '_')),
  }));
}
