import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { NEWS_CATEGORIES, BASICS_CATEGORIES } from './site.config';

const source = z.object({
  title: z.string().min(3),
  publisher: z.string().min(2),
  url: z.url(),
  date: z.coerce.date().optional(),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string().min(10).max(110),
    seoTitle: z.string().min(10).max(65).optional(), // shorter title for search results when the headline is long
    illustration: z.string().optional(), // name of a motif in src/lib/illustrations.ts
    description: z.string().min(50).max(170),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(Object.keys(NEWS_CATEGORIES) as [string, ...string[]]),
    tags: z.array(z.string()).min(1).max(8),
    region: z.string().default('Global'),
    takeaways: z.array(z.string()).min(3).max(5),
    sources: z.array(source).min(2),
    basics: z.array(z.string()).default([]), // slugs of related basics guides
    author: z.string().default('Plainworld Desk'),
    draft: z.boolean().default(false),
  }),
});

const basics = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/basics' }),
  schema: z.object({
    title: z.string().min(10).max(110),
    seoTitle: z.string().min(10).max(65).optional(), // shorter title for search results when the headline is long
    illustration: z.string().optional(), // name of a motif in src/lib/illustrations.ts
    description: z.string().min(50).max(170),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(Object.keys(BASICS_CATEGORIES) as [string, ...string[]]),
    tags: z.array(z.string()).min(1).max(8),
    level: z.enum(['Beginner', 'Intermediate']).default('Beginner'),
    timeToLearn: z.string(), // e.g. "15 minutes"
    youWillLearn: z.array(z.string()).min(3).max(6),
    sources: z.array(source).default([]),
    related: z.array(z.string()).default([]),
    safetyNote: z.string().optional(),
    author: z.string().default('Plainworld Desk'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { news, basics };
