// Google News sitemap: only articles from the last 48 hours (Google's rule).
import type { APIContext } from 'astro';
import { getNews } from '../lib/content';
import { SITE } from '../site.config';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function GET({ site }: APIContext) {
  const cutoff = Date.now() - 48 * 60 * 60 * 1000;
  const recent = (await getNews()).filter((p) => p.data.pubDate.getTime() >= cutoff);
  const urls = recent
    .map(
      (p) => `  <url>
    <loc>${new URL(`/news/${p.id}/`, site)}</loc>
    <news:news>
      <news:publication><news:name>${esc(SITE.name)}</news:name><news:language>en</news:language></news:publication>
      <news:publication_date>${p.data.pubDate.toISOString()}</news:publication_date>
      <news:title>${esc(p.data.title)}</news:title>
    </news:news>
  </url>`,
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
