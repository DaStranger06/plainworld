import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getBasics } from '../../lib/content';
import { SITE } from '../../site.config';

export async function GET(context: APIContext) {
  const guides = (await getBasics()).sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime()).slice(0, 50);
  return rss({
    title: `${SITE.name}: The basics`,
    description: 'Beginner guides to everything, explained plainly.',
    site: context.site!,
    trailingSlash: true,
    customData: `<language>en</language>`,
    items: guides.map((g) => ({
      title: g.data.title,
      description: g.data.description,
      pubDate: g.data.updatedDate ?? g.data.pubDate,
      link: `/basics/${g.id}/`,
      categories: g.data.tags,
    })),
  });
}
