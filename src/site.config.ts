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
  turnstileSiteKey: process.env.TURNSTILE_SITE_KEY || '0x4AAAAAAGmjTi0gmlOPAU1r',
} as const;

export const NEWS_CATEGORIES = {
  world: 'World',
  politics: 'Politics',
  economy: 'Economy',
  technology: 'Technology',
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
  world: ['#2f6fed', '#1b3f8f', '#e4edff'],
  politics: ['#7b3fe4', '#46218a', '#efe6ff'],
  economy: ['#e08a00', '#8a5200', '#fff1d6'],
  technology: ['#6a4cff', '#35239e', '#ebe7ff'],
  science: ['#0f9d8a', '#06574c', '#dcf5f1'],
  climate: ['#2e9e4f', '#17592a', '#e0f4e5'],
  health: ['#e0447a', '#8f1d45', '#ffe4ee'],
  culture: ['#d6336c', '#861b42', '#ffe3ec'],
  sport: ['#f06a1d', '#93380a', '#ffe9dc'],
  research: ['#0f9d8a', '#06574c', '#dcf5f1'],
  curious: ['#b5179e', '#6b0c5d', '#fbe3f6'],
  'tech-and-coding': ['#6a4cff', '#35239e', '#ebe7ff'],
  money: ['#e08a00', '#8a5200', '#fff1d6'],
  'health-and-safety': ['#e0447a', '#8f1d45', '#ffe4ee'],
  'home-and-practical': ['#f06a1d', '#93380a', '#ffe9dc'],
  'science-and-nature': ['#0f9d8a', '#06574c', '#dcf5f1'],
  'society-and-world': ['#2f6fed', '#1b3f8f', '#e4edff'],
  'life-and-work': ['#b5179e', '#6b0c5d', '#fbe3f6'],
};

export type NewsCategory = keyof typeof NEWS_CATEGORIES;
export type BasicsCategory = keyof typeof BASICS_CATEGORIES;
