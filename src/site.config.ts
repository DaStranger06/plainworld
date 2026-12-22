// Central site settings. Change these in one place.
// Siam picked the name Sekai (世界, the world) on 13 Dec 2026. The repo and URL keep the old 'plainworld' path.
export const SITE = {
  name: 'Sekai',
  tagline: 'The news, and the basics behind it, explained plainly.',
  description:
    'Sekai explains world news in plain English and pairs every story with beginner guides to the basics behind it, from encryption to tying a knot.',
  url: process.env.SITE_URL ?? 'https://dastranger06.github.io/plainworld',
  locale: 'en',
  ogLocale: 'en_GB',
  author: 'Sekai Desk',
  publisher: 'Sekai',
  // No site mailbox exists yet, so readers write through the public repo's issues.
  contactUrl: 'https://github.com/DaStranger06/plainworld/issues/new',
  twitter: '', // e.g. '@plainworld' once an account exists
  postsPerPage: 12,
  // Ask page AI answers. Empty = AI answers off, Wikipedia answers only. Set via repo variables at build time.
  askApi: (process.env.ASK_API_URL || 'https://plainworld-ask.sazzadhsiam06.workers.dev').replace(/\/+$/, ''),
  // Turnstile site key is public by design (the secret key lives only in the Worker).
  // Live scores come from the same free Worker (GET /scores, cached for a minute).
  scoresApi: (process.env.SCORES_API_URL || 'https://plainworld-ask.sazzadhsiam06.workers.dev/scores').replace(/\/+$/, ''),
  turnstileSiteKey: process.env.TURNSTILE_SITE_KEY || '0x4AAAAAAGmjTi0gmlOPAU1r',
} as const;

export const NEWS_CATEGORIES = {
  world: 'World',
  politics: 'Politics',
  economy: 'Economy',
  technology: 'Technology',
  gadgets: 'Gadgets',
  science: 'Science',
  research: 'Research',
  curious: 'Curious finds',
  climate: 'Climate',
  health: 'Health',
  culture: 'Culture',
  sport: 'Sport',
} as const;

// Meta descriptions for news section pages (search snippets).
export const NEWS_CATEGORY_DESC: Record<string, string> = {
  world: 'World news explained in plain English, with the background, named sources and what comes next.',
  politics: 'Elections, governments and the laws they pass, explained plainly with key points and named sources.',
  economy: 'Prices, markets, jobs and trade explained in plain English, with what each story means for your money.',
  technology: 'Tech news explained plainly: AI, security, the internet and the companies behind them, with sources.',
  science: 'New science explained in plain English: what was found, how sure researchers are and why it matters.',
  research: 'New studies explained plainly: what researchers found, how they found it and what it does not prove.',
  curious: 'Strange, surprising and overlooked stories from around the world, explained in plain English.',
  climate: 'Climate and environment news explained plainly: emissions, extreme weather, energy and what is changing.',
  health: 'Health and medicine news explained in plain English, with what a finding means for ordinary people.',
  culture: 'Music, film, books, the internet and the arts, with the news behind them explained in plain English.',
  sport: 'Sport news explained plainly: rulings, records and the business of the game, beyond the score.',
};

export const BASICS_CATEGORIES = {
  'tech-and-coding': { label: 'Tech and coding', blurb: 'How computers, the internet and code work, and how to use them.' },
  money: { label: 'Money', blurb: 'Budgets, saving, borrowing, investing and how the economy touches your wallet.' },
  'health-and-safety': { label: 'Health and safety', blurb: 'First aid, your body, sleep, food and staying safe at home.' },
  'home-and-practical': { label: 'Home and everyday skills', blurb: 'Knots, cooking, repairs, laundry and the small skills that make life easier.' },
  'science-and-nature': { label: 'Science and nature', blurb: 'Electricity, weather, the climate, space and the living world.' },
  'society-and-world': { label: 'Society and the world', blurb: 'Elections, laws, institutions and how to make sense of the news.' },
  'life-and-work': { label: 'Life and work', blurb: 'Learning, time, writing, speaking and getting the job you want.' },
} as const;

// One colour family per subject: [main, dark, light tint]. Used by cards, kickers and illustrations.
export const PALETTE: Record<string, readonly [string, string, string]> = {
  // Muted, print-like inks: [main, dark, light tint]. Used for illustrations and small section labels only.
  world: ['#2d5d8a', '#1c3a57', '#e7e7e3'],
  politics: ['#7a4e7e', '#4b2e4e', '#eee4e1'],
  economy: ['#b07d1a', '#6b4b0e', '#f2e7d4'],
  technology: ['#3e5c76', '#243747', '#e8e5e1'],
  gadgets: ['#3e5c76', '#243747', '#e8e5e1'],
  science: ['#2f7d6d', '#1b4a40', '#e6e8de'],
  research: ['#2f7d6d', '#1b4a40', '#e6e8de'],
  curious: ['#9a4a6b', '#5e2c41', '#efe3de'],
  climate: ['#4f7a3a', '#2f4a22', '#e9e8d9'],
  health: ['#b0473a', '#6e2a22', '#f1e3d9'],
  culture: ['#9a4a6b', '#5e2c41', '#efe3de'],
  sport: ['#c0622a', '#77391a', '#f2e4d6'],
  'tech-and-coding': ['#3e5c76', '#243747', '#e8e5e1'],
  money: ['#b07d1a', '#6b4b0e', '#f2e7d4'],
  'health-and-safety': ['#b0473a', '#6e2a22', '#f1e3d9'],
  'home-and-practical': ['#c0622a', '#77391a', '#f2e4d6'],
  'science-and-nature': ['#2f7d6d', '#1b4a40', '#e6e8de'],
  'society-and-world': ['#2d5d8a', '#1c3a57', '#e7e7e3'],
  'life-and-work': ['#9a4a6b', '#5e2c41', '#efe3de'],
};

export type NewsCategory = keyof typeof NEWS_CATEGORIES;
export type BasicsCategory = keyof typeof BASICS_CATEGORIES;

// Fun names for the main sections (Siam, 13 Dec 2026). The plain word sits beside each in small type
// so first-time visitors still know where they are going. URLs stay the same.
export const PAGES = {
  basics: { name: 'Cheat Codes', en: 'Basics' },
  news: { name: 'The Pulse', en: 'News' },
  ask: { name: 'Rabbit Hole', en: 'Ask' },
  games: { name: 'Arcade', en: 'Games' },
  scores: { name: 'Matchday', en: 'Scores' },
  nook: { name: 'Hideout', en: 'Calm rooms' },
  hangout: { name: 'Night Owl', en: 'Café' },
  shelf: { name: 'Stash', en: 'Your shelf' },
} as const;
export type PageKey = keyof typeof PAGES;
