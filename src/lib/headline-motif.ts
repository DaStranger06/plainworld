// Picks a hand-drawn illustration for a headline from another outlet (the hourly feeds in
// src/data/wire.json and src/data/gadgets.json). We never copy the outlet's own photo: press photos
// are licensed to that outlet. Instead the headline's words choose a motif from src/lib/illustrations.ts,
// tinted with the colours of the matching news category. First matching rule wins, so specific rules
// come before general ones. Add words here when a headline gets the wrong (or the fallback) picture.

type Rule = [motif: string, category: string, words: string[]];

const GADGET_RULES: Rule[] = [
  ['gamepad', 'gadgets', ['gaming', 'game', 'games', 'console', 'consoles', 'playstation', 'ps5', 'ps6', 'xbox', 'nintendo', 'switch 2', 'steam deck', 'controller', 'fortnite', 'minecraft', 'roblox', 'gta', 'remake', 'remakes', 'esports']],
  ['headset', 'gadgets', ['earbuds', 'headphones', 'airpods', 'buds', 'speaker', 'speakers', 'soundbar', 'audio', 'earphones', 'spotify', 'audiobook', 'audiobooks', 'podcast', 'podcasts', 'music']],
  ['clock', 'gadgets', ['watch', 'smartwatch', 'apple watch', 'galaxy watch', 'wearable', 'wearables', 'fitness tracker', 'smart ring', 'oura']],
  ['camera', 'gadgets', ['camera', 'cameras', 'gopro', 'dslr', 'mirrorless', 'lens', 'drone', 'drones', 'dji']],
  ['battery', 'gadgets', ['charger', 'chargers', 'charging', 'power bank', 'battery', 'batteries', 'magsafe', 'qi2']],
  ['laptop', 'gadgets', ['laptop', 'laptops', 'macbook', 'chromebook', 'notebook', 'thinkpad', 'pc', 'pcs', 'desktop', 'monitor', 'ipad', 'tablet', 'tablets', 'mac']],
  ['ai-chip', 'gadgets', ['chip', 'chips', 'processor', 'snapdragon', 'dimensity', 'cpu', 'gpu', 'nvidia', 'amd', 'intel', 'tensor']],
  ['car', 'gadgets', ['car', 'cars', 'ev', 'evs', 'tesla', 'carplay']],
  ['phone', 'gadgets', ['phone', 'phones', 'iphone', 'smartphone', 'pixel', 'galaxy', 'oneplus', 'xiaomi', 'foldable', 'fold', 'flip']],
  ['code-window', 'gadgets', ['update', 'android', 'ios', 'ios 26', 'ios 27', 'software', 'beta', 'app', 'apps', 'firmware', 'one ui', 'hyperos', 'whatsapp', 'app store', 'play store', 'macos', 'windows 11', 'windows 12', 'browser', 'chrome']],
];

const NEWS_RULES: Rule[] = [
  ['rocket', 'science', ['rocket', 'rockets', 'spacex', 'nasa', 'isro', 'spacecraft', 'astronaut', 'astronauts', 'satellite', 'satellites', 'space station', 'starship', 'moon', 'lunar', 'mars']],
  ['telescope', 'science', ['telescope', 'galaxy', 'galaxies', 'asteroid', 'comet', 'black hole', 'astronomers']],
  ['volcano', 'climate', ['earthquake', 'earthquakes', 'quake', 'volcano', 'eruption', 'erupts', 'tsunami', 'landslide', 'landslides']],
  ['weather', 'climate', ['storm', 'storms', 'hurricane', 'typhoon', 'cyclone', 'flood', 'floods', 'flooding', 'snow', 'blizzard', 'tornado', 'monsoon', 'rainfall', 'weather']],
  ['earth-heat', 'climate', ['climate', 'wildfire', 'wildfires', 'bushfire', 'fire', 'fires', 'blaze', 'heatwave', 'heat', 'emissions', 'warming', 'drought', 'cop30', 'cop31', 'fossil fuels']],
  ['tent', 'world', ['refugee', 'refugees', 'migrant', 'migrants', 'migration', 'asylum', 'aid', 'humanitarian', 'famine', 'hunger', 'starvation', 'displaced', 'shelter', 'evacuated', 'evacuation']],
  ['handshake', 'world', ['deal', 'deals', 'talks', 'summit', 'agreement', 'agree', 'agrees', 'ceasefire', 'truce', 'peace', 'treaty', 'negotiations', 'negotiators', 'diplomat', 'diplomats', 'diplomatic', 'alliance', 'meets', 'visit', 'visits']],
  ['megaphone', 'politics', ['protest', 'protests', 'protesters', 'protester', 'demonstrators', 'demonstration', 'rally', 'rallies', 'walkout', 'union', 'unions', 'boycott']],
  ['gavel', 'politics', ['court', 'courts', 'judge', 'judges', 'trial', 'ruling', 'rules', 'verdict', 'sentenced', 'jailed', 'prison', 'lawsuit', 'sues', 'sued', 'charged', 'convicted', 'acquitted', 'prosecutors', 'appeal', 'crime', 'arrested', 'arrest', 'police', 'investigation', 'inquiry']],
  ['helmet', 'world', ['war', 'wars', 'military', 'army', 'troops', 'soldiers', 'soldier', 'missile', 'missiles', 'drone', 'drones', 'strike', 'strikes', 'airstrike', 'airstrikes', 'attack', 'attacks', 'shelling', 'bombing', 'bomb', 'invasion', 'fighting', 'offensive', 'nato', 'defence', 'defense', 'rebels', 'militants', 'gunmen', 'hostages', 'navy', 'national guard']],
  ['ballot', 'politics', ['election', 'elections', 'vote', 'votes', 'voters', 'voting', 'poll', 'polls', 'referendum', 'president', 'presidential', 'prime minister', 'pm', 'parliament', 'minister', 'government', 'senate', 'congress', 'party', 'campaign', 'coalition', 'opposition', 'chancellor', 'impeachment', 'lawmakers', 'mps', 'midterm', 'midterms', 'republicans', 'democrats', 'conservatives', 'labour', 'senator']],
  ['plane', 'world', ['plane', 'planes', 'flight', 'flights', 'airline', 'airlines', 'airport', 'airports', 'aviation', 'jet', 'jets', 'boeing', 'airbus', 'pilot', 'pilots']],
  ['fuel-pump', 'economy', ['oil', 'gas', 'petrol', 'gasoline', 'fuel', 'diesel', 'opec', 'pipeline', 'energy prices', 'crude', 'lng']],
  ['ship', 'economy', ['ship', 'ships', 'shipping', 'port', 'ports', 'tanker', 'tankers', 'vessel', 'vessels', 'cargo', 'trade', 'tariff', 'tariffs', 'exports', 'imports', 'red sea', 'canal']],
  ['bank', 'economy', ['interest rate', 'interest rates', 'central bank', 'fed', 'federal reserve', 'ecb', 'inflation', 'bank', 'banks', 'banking', 'rate cut', 'rate hike']],
  ['candles', 'economy', ['stocks', 'shares', 'market', 'markets', 'economy', 'economic', 'gdp', 'recession', 'growth', 'investors', 'dow', 'nasdaq', 'ftse', 'crypto', 'bitcoin', 'debt']],
  ['coin-jar', 'economy', ['price', 'prices', 'cost', 'costs', 'budget', 'wages', 'pay', 'salary', 'pension', 'pensions', 'jobs', 'unemployment', 'workers', 'spending', 'auction', 'sells', 'sold', 'billion', 'million']],
  ['receipt', 'economy', ['tax', 'taxes', 'vat']],
  ['vaccine', 'health', ['virus', 'outbreak', 'vaccine', 'vaccines', 'disease', 'covid', 'flu', 'measles', 'cholera', 'mpox', 'ebola', 'pandemic', 'infection', 'infections', 'bird flu']],
  ['brain', 'health', ['mental health', 'dementia', "alzheimer's", 'alzheimer', 'brain', 'depression', 'anxiety']],
  ['heart-pulse', 'health', ['hospital', 'hospitals', 'health', 'doctors', 'doctor', 'nurses', 'patients', 'cancer', 'medical', 'drug', 'drugs', 'medicine', 'nhs', 'surgery']],
  ['cracked-lock', 'technology', ['hack', 'hacked', 'hackers', 'cyberattack', 'cyber', 'breach', 'ransomware', 'spyware', 'leak', 'leaked']],
  ['ai-chip', 'technology', ['ai', 'artificial intelligence', 'chatbot', 'chatgpt', 'openai', 'anthropic', 'gemini', 'chip', 'chips', 'semiconductor', 'semiconductors', 'nvidia', 'robot', 'robots']],
  ['phone', 'technology', ['phone', 'phones', 'iphone', 'smartphone', 'smartphones']],
  ['globe-network', 'technology', ['internet', 'social media', 'tiktok', 'meta', 'facebook', 'instagram', 'google', 'apple', 'microsoft', 'amazon', 'online', 'app', 'apps', 'tech']],
  ['car', 'technology', ['car', 'cars', 'electric vehicle', 'electric vehicles', 'ev', 'evs', 'tesla', 'carmaker', 'carmakers', 'road', 'crash']],
  ['football', 'sport', ['football', 'soccer', 'cricket', 'rugby', 'tennis', 'basketball', 'olympics', 'olympic', 'world cup', 'f1', 'formula one', 'nba', 'nfl', 'match', 'league', 'fifa', 'uefa']],
  ['trophy', 'sport', ['wins', 'champion', 'champions', 'championship', 'title', 'award', 'awards', 'prize', 'nobel', 'medal']],
  ['music-wave', 'culture', ['music', 'singer', 'concert', 'album', 'band', 'film', 'films', 'movie', 'festival', 'oscars', 'grammy', 'actor', 'actress']],
  ['book-open', 'culture', ['book', 'books', 'author', 'novel', 'museum', 'history', 'historic', 'archaeologists', 'ancient', 'heritage', 'pope', 'church']],
  ['flashcards', 'world', ['school', 'schools', 'students', 'student', 'university', 'universities', 'teachers', 'exam', 'exams', 'education']],
  ['magnifier-chart', 'research', ['study', 'scientists', 'researchers', 'research', 'discovery', 'discovered', 'finds', 'report', 'data', 'survey']],
  ['whale', 'science', ['whale', 'whales', 'orca', 'orcas', 'dolphin', 'dolphins', 'marine', 'shark', 'sharks', 'ocean', 'oceans', 'sea life', 'coral', 'reef']],
  ['carbon-cycle', 'science', ['species', 'wildlife', 'animals', 'animal', 'nature', 'forest', 'forests', 'birds', 'zoo']],
  ['water-drop', 'climate', ['water', 'river', 'rivers', 'dam', 'rain']],
];

const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const compile = (rules: Rule[]) =>
  rules.map(([motif, category, words]) => ({ motif, category, re: new RegExp(`(?:^|[^a-z0-9'])(?:${words.map(esc).join('|')})(?=$|[^a-z0-9])`) }));
const GADGETS = compile(GADGET_RULES);
const NEWS = compile(NEWS_RULES);

export interface HeadlineArt { motif: string; category: string }

/** Choose a motif and colour category for a headline. `kind` picks the rule set tried first. */
export function headlineArt(title: string, kind: 'world' | 'gadgets' = 'world'): HeadlineArt {
  const t = ' ' + title.toLowerCase().replace(/[’‘]/g, "'") + ' ';
  const order = kind === 'gadgets' ? [...GADGETS, ...NEWS] : NEWS;
  for (const r of order) if (r.re.test(t)) return { motif: r.motif, category: r.category };
  return kind === 'gadgets' ? { motif: 'phone', category: 'gadgets' } : { motif: 'globe-laurel', category: 'world' };
}
