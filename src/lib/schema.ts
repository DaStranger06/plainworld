import { SITE } from '../site.config';

export function breadcrumbLd(site: URL | undefined, items: { label: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((i, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: i.label,
      item: new URL(i.href, site).toString(),
    })),
  };
}

export function articleLd(opts: {
  site: URL | undefined;
  type: 'NewsArticle' | 'Article';
  url: string;
  title: string;
  description: string;
  image: string;
  published: Date;
  modified?: Date;
  section: string;
  tags: string[];
  author: string;
  citations?: string[];
  wordCount?: number;
}) {
  const { site } = opts;
  return {
    '@context': 'https://schema.org',
    '@type': opts.type,
    mainEntityOfPage: { '@type': 'WebPage', '@id': opts.url },
    headline: opts.title,
    description: opts.description,
    image: [new URL(opts.image, site).toString()],
    datePublished: opts.published.toISOString(),
    dateModified: (opts.modified ?? opts.published).toISOString(),
    articleSection: opts.section,
    keywords: opts.tags.join(', '),
    inLanguage: SITE.locale,
    isAccessibleForFree: true,
    wordCount: opts.wordCount,
    author: { '@type': 'Organization', name: opts.author, url: new URL('/about/', site).toString() },
    publisher: { '@id': new URL('/#organization', site).toString() },
    isPartOf: { '@id': new URL('/#website', site).toString() },
    ...(opts.citations?.length ? { citation: opts.citations } : {}),
  };
}
