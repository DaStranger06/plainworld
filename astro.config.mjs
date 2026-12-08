import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadAll } from './scripts/lib.mjs';

const site = process.env.SITE_URL ?? 'https://plainworld.org';

// Topic pages with fewer than 2 articles are marked noindex, so keep them out of the sitemap too.
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const counts = new Map();
const all = loadAll();
for (const e of [...all.news, ...all.basics]) {
  if (e.data?.draft) continue;
  for (const t of e.data?.tags ?? []) counts.set(slug(t), (counts.get(slug(t)) ?? 0) + 1);
}
const lastmod = new Map();
for (const e of [...all.news, ...all.basics]) {
  const d = e.data?.updatedDate ?? e.data?.pubDate;
  if (d) lastmod.set(`/${e.kind}/${e.slug}/`, new Date(d).toISOString());
}
const thinTopics = new Set([...counts].filter(([, n]) => n < 2).map(([k]) => k));

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        if (path.startsWith('/search/')) return false;
        if (/\/page\/\d+\/$/.test(path) || /^\/news\/\d+\/$/.test(path)) return false;
        const topic = path.match(/^\/topics\/([^/]+)\/$/);
        if (topic && thinTopics.has(topic[1])) return false;
        return true;
      },
      serialize: (item) => {
        const lm = lastmod.get(new URL(item.url).pathname);
        return lm ? { ...item, lastmod: lm } : item;
      },
    }),
  ],
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
});
