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
