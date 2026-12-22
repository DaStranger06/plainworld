import { getCollection, type CollectionEntry } from 'astro:content';

export type News = CollectionEntry<'news'>;
export type Basic = CollectionEntry<'basics'>;

const isLive = (d: { data: { draft: boolean; pubDate: Date } }) =>
  !d.data.draft && d.data.pubDate.getTime() <= Date.now() + 60 * 60 * 1000;

export async function getNews(): Promise<News[]> {
  const all = await getCollection('news', isLive);
  return all.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

// Gadgets stories have their own section (/gadgets/), so the News pages leave them out.
export const isGadget = (p: News) => p.data.category === 'gadgets';
export async function getNewsOnly(): Promise<News[]> {
  return (await getNews()).filter((p) => !isGadget(p));
}
// Where a story's section lives: Gadgets has its own page, other categories sit under News.
export const sectionHref = (cat: string) => (cat === 'gadgets' ? '/gadgets/' : `/news/category/${cat}/`);

export async function getBasics(): Promise<Basic[]> {
  const all = await getCollection('basics', isLive);
  return all.sort((a, b) => a.data.title.localeCompare(b.data.title));
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function readingMinutes(body: string | undefined): number {
  const words = (body ?? '').replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function allTags(entries: Array<News | Basic>): Map<string, { label: string; count: number }> {
  const map = new Map<string, { label: string; count: number }>();
  for (const e of entries) {
    for (const t of e.data.tags) {
      const k = slugify(t);
      const cur = map.get(k);
      map.set(k, { label: cur?.label ?? t, count: (cur?.count ?? 0) + 1 });
    }
  }
  return map;
}

export function absolute(path: string, site: URL | undefined): string {
  return new URL(path, site).toString();
}

// Library call numbers for guides: subject number (order in BASICS_CATEGORIES) and the guide's place in that subject
// by publication date, e.g. "4.07". New guides take the next number, so existing numbers never change.
import { BASICS_CATEGORIES } from '../site.config';
export function callNumbers(guides: Basic[]): Map<string, string> {
  const map = new Map<string, string>();
  Object.keys(BASICS_CATEGORIES).forEach((cat, ci) => {
    guides.filter((g) => g.data.category === cat)
      .sort((a, b) => a.data.pubDate.getTime() - b.data.pubDate.getTime() || a.id.localeCompare(b.id))
      .forEach((g, i) => map.set(g.id, `${ci + 1}.${String(i + 1).padStart(2, '0')}`));
  });
  return map;
}

// One deep jewel tone per Basics subject (ivory text sits on it), in BASICS_CATEGORIES order. Used by the catalogue drawers and guide heads.
export const SUBJECT_COLORS = ['#5c4033', '#9a3b26', '#3b3f5c', '#6b3346', '#7d5a1e', '#3a332e', '#8a4b2a'];
export function subjectColor(category: string): string {
  const i = Object.keys(BASICS_CATEGORIES).indexOf(category);
  return SUBJECT_COLORS[(i < 0 ? 0 : i) % SUBJECT_COLORS.length];
}

/** The story behind today's learning (Today's three on home, the board in Night Owl): the newest
 *  non-gadget story with a guide behind it, so everyone meets the same topic on the same day. */
export async function todaysStory() {
  const news = (await getNews()).filter((p) => p.data.category !== 'gadgets');
  const guides = new Map((await getBasics()).map((g) => [g.id, g]));
  const story = news.slice(0, 6).find((p) => p.data.basics.some((b) => guides.has(b))) ?? news[0];
  const guide = guides.get(story.data.basics.find((b) => guides.has(b)) ?? '');
  return { story, guide };
}
