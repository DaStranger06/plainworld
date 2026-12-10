import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadAll } from './scripts/lib.mjs';

const site = process.env.SITE_URL ?? 'https://dastranger06.github.io/plainworld';

const all = loadAll();
const lastmod = new Map();
for (const e of [...all.news, ...all.basics]) {
  const d = e.data?.updatedDate ?? e.data?.pubDate;
  if (d) lastmod.set(`/${e.kind}/${e.slug}/`, new Date(d).toISOString());
}

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        if (path.startsWith('/search/') || path === '/news/category/gadgets/') return false;
        if (/\/page\/\d+\/$/.test(path) || /^\/news\/\d+\/$/.test(path)) return false;
        if (path.startsWith('/saved/') || path.startsWith('/ask/')) return path === '/ask/';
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
