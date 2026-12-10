import type { APIContext } from 'astro';
import { getNews, getBasics, formatDate } from '../../lib/content';
import { ogPng } from '../../lib/og';
import { NEWS_CATEGORIES, BASICS_CATEGORIES, SITE } from '../../site.config';

export async function getStaticPaths() {
  const news = await getNews();
  const basics = await getBasics();
  return [
    { params: { slug: 'default' }, props: { kicker: 'News and the basics behind it', title: SITE.tagline, footer: 'plain-English explainers' } },
    // Section cards for hub pages, so shares and image search show what the page is.
    ...[
      ['news', 'News', 'The news, explained plainly', 'key points and named sources'],
      ['basics', 'Basics', 'Beginner guides to everything', 'from coding to tying a knot'],
      ['gadgets', 'Gadgets', 'Phones, laptops and accessories', 'what is new and who it is for'],
      ['scores', 'Scores', 'Live scores, results and fixtures', 'football, cricket, basketball and more'],
      ['calm', 'Calm rooms', 'Rain, fire, quiet music and slow breathing', 'eight rooms to sit in'],
      ['ask', 'Ask', 'Ask anything, get a plain answer', 'guides and Wikipedia'],
    ].map(([slug, kicker, title, footer]) => ({ params: { slug: `section/${slug}` }, props: { kicker, title, footer } })),
    ...news.map((p) => ({
      params: { slug: `news/${p.id}` },
      props: { kicker: `${NEWS_CATEGORIES[p.data.category as keyof typeof NEWS_CATEGORIES]} · ${p.data.region}`, title: p.data.title, footer: formatDate(p.data.pubDate) },
    })),
    ...basics.map((g) => ({
      params: { slug: `basics/${g.id}` },
      props: { kicker: `Basics · ${BASICS_CATEGORIES[g.data.category as keyof typeof BASICS_CATEGORIES].label}`, title: g.data.title, footer: `${g.data.level} · ${g.data.timeToLearn}` },
    })),
  ];
}

export async function GET({ props }: APIContext) {
  const png = await ogPng(props as { kicker: string; title: string; footer: string });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
