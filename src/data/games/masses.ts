// Balance: things with a known weight, in grams. `lo` and `hi` are the range the linked page gives (the same number twice
// when it gives one figure). `many` is the plural used in "How many … weigh the same as …".
export interface Mass { one: string; many: string; lo: number; hi: number; say: string; url: string }
const W = (t: string) => `https://en.wikipedia.org/wiki/${t}`;
const OOM = W('Orders_of_magnitude_(mass)');
const KG = 1000, T = 1e6;

export const MASSES: Mass[] = [
  { one: 'a table tennis ball', many: 'table tennis balls', lo: 2.7, hi: 2.7, say: '2.7 g', url: W('Table_tennis') },
  { one: 'a one-euro coin', many: 'one-euro coins', lo: 7.5, hi: 7.5, say: '7.5 g', url: OOM },
  { one: 'a golf ball', many: 'golf balls', lo: 45.93, hi: 45.93, say: 'at most 45.93 g', url: W('Golf_ball') },
  { one: 'a tennis ball', many: 'tennis balls', lo: 56, hi: 59.4, say: '56 to 59.4 g', url: W('Tennis_ball') },
  { one: 'a newborn panda', many: 'newborn pandas', lo: 90, hi: 130, say: '90 to 130 g', url: W('Giant_panda') },
  { one: 'a baseball', many: 'baseballs', lo: 142, hi: 149, say: '142 to 149 g', url: OOM },
  { one: 'a football', many: 'footballs', lo: 410, hi: 450, say: '410 to 450 g', url: W('Ball_(association_football)') },
  { one: 'a litre of water', many: 'litres of water', lo: KG, hi: KG, say: '1 kg', url: OOM },
  { one: 'a hedgehog', many: 'hedgehogs', lo: 1100, hi: 1100, say: 'about 1.1 kg', url: W('European_hedgehog') },
  { one: 'an ostrich egg', many: 'ostrich eggs', lo: 1400, hi: 1400, say: '1.4 kg on average', url: W('Common_ostrich') },
  { one: 'a newborn baby', many: 'newborn babies', lo: 2.5 * KG, hi: 4 * KG, say: '2.5 to 4 kg', url: OOM },
  { one: 'a house cat', many: 'house cats', lo: 4 * KG, hi: 5 * KG, say: '4 to 5 kg', url: OOM },
  { one: 'the heaviest bowling ball', many: 'of the heaviest bowling balls', lo: 7.3 * KG, hi: 7.3 * KG, say: '7.3 kg at most', url: W('Bowling_ball') },
  { one: 'a gold bar', many: 'gold bars', lo: 12.4 * KG, hi: 12.4 * KG, say: '12.4 kg, bank size', url: W('Gold_bar') },
  { one: 'an emperor penguin', many: 'emperor penguins', lo: 25 * KG, hi: 45 * KG, say: '25 to 45 kg', url: W('Emperor_penguin') },
  { one: 'a capybara', many: 'capybaras', lo: 48.9 * KG, hi: 48.9 * KG, say: '48.9 kg on average in Venezuela', url: W('Capybara') },
  { one: 'an adult person', many: 'adult people', lo: 70 * KG, hi: 70 * KG, say: 'about 70 kg', url: OOM },
  { one: 'a giant panda', many: 'giant pandas', lo: 100 * KG, hi: 115 * KG, say: '100 to 115 kg', url: W('Giant_panda') },
  { one: 'an ostrich', many: 'ostriches', lo: 90 * KG, hi: 130 * KG, say: '90 to 130 kg', url: W('Common_ostrich') },
  { one: 'a lion', many: 'lions', lo: 130 * KG, hi: 180 * KG, say: '130 to 180 kg', url: OOM },
  { one: 'a giant tortoise', many: 'giant tortoises', lo: 200 * KG, hi: 250 * KG, say: '200 to 250 kg', url: OOM },
  { one: 'a grand piano', many: 'grand pianos', lo: 240 * KG, hi: 450 * KG, say: '240 to 450 kg', url: OOM },
  { one: 'a male giraffe', many: 'male giraffes', lo: 1192 * KG, hi: 1192 * KG, say: '1,192 kg on average', url: W('Giraffe') },
  { one: 'a hippo', many: 'hippos', lo: 1365 * KG, hi: 1480 * KG, say: '1.4 to 1.5 tonnes on average', url: W('Hippopotamus') },
  { one: 'a family car', many: 'family cars', lo: 1300 * KG, hi: 1600 * KG, say: '1.3 to 1.6 tonnes', url: OOM },
  { one: 'a T. rex', many: 'T. rexes', lo: 8.8 * T, hi: 8.8 * T, say: 'about 8.8 tonnes', url: W('Tyrannosaurus') },
  { one: 'the Hubble telescope', many: 'Hubble telescopes', lo: 11 * T, hi: 11 * T, say: '11 tonnes', url: OOM },
  { one: 'the bell Big Ben', many: 'Big Ben bells', lo: 14 * T, hi: 14 * T, say: '14 tonnes', url: OOM },
  { one: 'the Hoba meteorite', many: 'Hoba meteorites', lo: 60 * T, hi: 60 * T, say: '60 tonnes', url: OOM },
  { one: 'a blue whale', many: 'blue whales', lo: 180 * T, hi: 180 * T, say: 'about 180 tonnes', url: OOM },
  { one: 'the Space Station', many: 'Space Stations', lo: 417 * T, hi: 417 * T, say: '417 tonnes', url: OOM },
  { one: 'the Eiffel Tower', many: 'Eiffel Towers', lo: 10100 * T, hi: 10100 * T, say: 'about 10,100 tonnes', url: W('Eiffel_Tower') },
  { one: 'the Titanic', many: 'Titanics', lo: 52000 * T, hi: 52000 * T, say: '52,000 tonnes, fully loaded', url: OOM },
];
