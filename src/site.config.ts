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

export const BASICS_CATEGORIES = {
  'tech-and-coding': { label: 'Tech and coding', blurb: 'How computers, the internet and code really work, and how to make them work for you.' },
  money: { label: 'Money', blurb: 'Budgets, saving, borrowing, investing and how the economy touches your wallet.' },
  'health-and-safety': { label: 'Health and safety', blurb: 'First aid, your body, sleep, food and staying safe at home.' },
  'home-and-practical': { label: 'Home and everyday skills', blurb: 'Knots, cooking, repairs, laundry and the small skills that make life easier.' },
  'science-and-nature': { label: 'Science and nature', blurb: 'The big ideas that explain electricity, weather, the climate and the living world.' },
  'society-and-world': { label: 'Society and the world', blurb: 'Elections, laws, institutions and how to make sense of the news.' },
  'life-and-work': { label: 'Life and work', blurb: 'Learning, time, writing, speaking and getting the job you want.' },
} as const;

// One colour family per subject: [main, dark, light tint]. Used by cards, kickers and illustrations.
export const PALETTE: Record<string, readonly [string, string, string]> = {
  // Muted, print-like inks: [main, dark, light tint]. Used for illustrations and small section labels only.
  world: ['#2d5d8a', '#1c3a57', '#dfe7ee'],
  politics: ['#7a4e7e', '#4b2e4e', '#ece2ea'],
  economy: ['#b07d1a', '#6b4b0e', '#f2e8d2'],
  technology: ['#3e5c76', '#243747', '#e0e5ea'],
  gadgets: ['#3e5c76', '#243747', '#e0e5ea'],
  science: ['#2f7d6d', '#1b4a40', '#dde9e4'],
  research: ['#2f7d6d', '#1b4a40', '#dde9e4'],
  curious: ['#9a4a6b', '#5e2c41', '#eee0e5'],
  climate: ['#4f7a3a', '#2f4a22', '#e3eadb'],
  health: ['#b0473a', '#6e2a22', '#f1e0dc'],
  culture: ['#9a4a6b', '#5e2c41', '#eee0e5'],
  sport: ['#c0622a', '#77391a', '#f3e3d6'],
  'tech-and-coding': ['#3e5c76', '#243747', '#e0e5ea'],
  money: ['#b07d1a', '#6b4b0e', '#f2e8d2'],
  'health-and-safety': ['#b0473a', '#6e2a22', '#f1e0dc'],
  'home-and-practical': ['#c0622a', '#77391a', '#f3e3d6'],
  'science-and-nature': ['#2f7d6d', '#1b4a40', '#dde9e4'],
  'society-and-world': ['#2d5d8a', '#1c3a57', '#dfe7ee'],
  'life-and-work': ['#9a4a6b', '#5e2c41', '#eee0e5'],
};

export type NewsCategory = keyof typeof NEWS_CATEGORIES;
export type BasicsCategory = keyof typeof BASICS_CATEGORIES;
