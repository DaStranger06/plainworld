// Central site settings. Change these in one place.
// GUESS: the name "Plainworld" and the domain are placeholders until Siam picks a real name and buys a domain.
export const SITE = {
  name: 'Plainworld',
  tagline: 'The news, and the basics behind it, explained plainly.',
  description:
    'Plainworld explains world news in plain English and pairs every story with beginner guides to the basics behind it, from encryption to tying a knot.',
  url: process.env.SITE_URL ?? 'https://plainworld.org',
  locale: 'en',
  ogLocale: 'en_GB',
  author: 'Plainworld Desk',
  publisher: 'Plainworld',
  email: 'hello@plainworld.org',
  twitter: '', // e.g. '@plainworld' once an account exists
  postsPerPage: 12,
} as const;

export const NEWS_CATEGORIES = {
  world: 'World',
  politics: 'Politics',
  economy: 'Economy',
  technology: 'Technology',
  science: 'Science',
  climate: 'Climate',
  health: 'Health',
  culture: 'Culture',
  sport: 'Sport',
} as const;

export const BASICS_CATEGORIES = {
  'tech-and-coding': { label: 'Tech and coding', blurb: 'How computers, the internet and code really work.' },
  money: { label: 'Money', blurb: 'Budgets, saving, investing and how markets work.' },
  'health-and-safety': { label: 'Health and safety', blurb: 'First aid, the body and staying safe.' },
  'home-and-practical': { label: 'Home and practical skills', blurb: 'Knots, cooking, repairs and everyday know-how.' },
  'science-and-nature': { label: 'Science and nature', blurb: 'The ideas that explain the physical world.' },
  'society-and-world': { label: 'Society and the world', blurb: 'Laws, institutions and how the world is run.' },
} as const;

export type NewsCategory = keyof typeof NEWS_CATEGORIES;
export type BasicsCategory = keyof typeof BASICS_CATEGORIES;
