// "Where to watch" links for Matchday. Only pages run by the competition itself, each opened and read on 22 Dec 2026.
// No page, no link: a guessed broadcaster is worse than none. Never add stream sites or lists made by third parties.
// Serie A and most cricket tours have no official list by country, so they are left out.
import type { Match } from './scores.ts';

const PAGES: Record<string, string> = {
  'Premier League': 'https://www.premierleague.com/en/watch-live',
  'FA Cup': 'https://www.thefa.com/competitions/thefacup/emirates-fa-cup-global-broadcast-partners',
  'League Cup': 'https://www.efl.com/how-to-watch/broadcast-partners/',
  'Champions League': 'https://www.uefa.com/uefachampionsleague/news/0253-0d82037aaedd-f371c464f919-1000--where-to-watch-the-champions-league-tv-broadcast-partners-li/',
  'Europa League': 'https://www.uefa.com/uefaeuropaleague/news/028d-1ae6d62165d6-69b17b354deb-1000--where-to-watch-the-europa-league-tv-broadcast-partners-li/',
  'Conference League': 'https://www.uefa.com/uefaconferenceleague/news/0285-18f79eae3aac-5c7eb199a66d-1000--where-to-watch-the-conference-league-tv-broadcast-partne/',
  Bundesliga: 'https://www.bundesliga.com/en/bundesliga/info/broadcasters',
  'Ligue 1': 'https://ligue1.com/en/international-broadcasters',
  'Saudi Pro League': 'https://www.spl.com.sa/en/news/where-to-watch',
  MLS: 'https://www.mlssoccer.com/how-to-watch/',
  // Season 16 only: check for the new guide each December.
  BBL: 'https://www.cricket.com.au/news/4621339/global-tv-guide-where-and-how-to-watch-bbl16-big-bash-seven-7plus-fox-kayo-eurosport-fancode-india-australia-uk-new-zealand-united-states',
  NBA: 'https://support.watch.nba.com/hc/en-us/articles/45190697886743-How-Can-I-Watch-Tonight-s-NBA-Games',
  NFL: 'https://support.nfl.com/hc/en-us/articles/40568374746644-How-to-access-LIVE-NFL-Regular-Season-games',
  NHL: 'https://www.nhl.com/where-to-watch',
};
// LALIGA has one page per country and no index, so only the countries whose page was read are here.
const LALIGA: Record<string, string> = {
  'Europe/London': 'https://www.laliga.com/en-GB/operators',
  'Asia/Kolkata': 'https://www.laliga.com/en-IN/where-to-watch-laliga-easports',
  'Asia/Calcutta': 'https://www.laliga.com/en-IN/where-to-watch-laliga-easports',
  'Europe/Madrid': 'https://www.laliga.com/en-ES/where-to-watch-laliga-easports',
};
// The league streams its own games here, on its verified channel.
const CHANNELS: Record<string, string> = { 'Indian Super League': 'https://www.youtube.com/@IndianSuperLeague/streams' };

const US = /^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Boise|Anchorage|Juneau|Indiana\/.+|Kentucky\/.+)|Pacific\/Honolulu)$/;

/** An official page for a game that is on or still to come. `zone` is the device's own time zone; nothing is looked up. */
export function watchLink(m: Match, zone = ''): { href: string; label: string } | null {
  if (m.state === 'post') return null;
  if (CHANNELS[m.league]) return { href: CHANNELS[m.league], label: "Watch on the league's YouTube" };
  const href = m.league === 'La Liga' ? LALIGA[zone] : PAGES[m.league];
  return href ? { href, label: 'Where to watch' } : null;
}
/** The national channels ESPN lists for this game. They only apply in the US, so only US time zones see them. */
export const usChannels = (m: Match, zone = '') => (m.state !== 'post' && US.test(zone) && m.tv?.length ? `On ${m.tv.join(', ')}` : '');
