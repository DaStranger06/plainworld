import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getNews } from '../lib/content';
import { SITE, NEWS_CATEGORIES } from '../site.config';

export async function GET(context: APIContext) {
  const posts = (await getNews()).slice(0, 50);
  return rss({
    title: `${SITE.name}: News explained`,
    description: SITE.description,
    site: context.site!,
    trailingSlash: true,
    customData: `<language>en</language>`,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      link: `/news/${p.id}/`,
      categories: [NEWS_CATEGORIES[p.data.category as keyof typeof NEWS_CATEGORIES], ...p.data.tags],
    })),
  });
}
