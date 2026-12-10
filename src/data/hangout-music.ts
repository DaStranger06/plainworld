// The Hangout jukebox: real recordings, streamed from the Internet Archive (archive.org/download).
// Every track is public domain or Creative Commons Attribution, and the jukebox shows its credit.
//   pd    US public domain: sound recordings published before 1926 (Music Modernization Act; 1925
//         recordings entered the public domain on 1 January 2026) of compositions published before 1931.
//         Source: the Great 78 Project transfers on the Internet Archive.
//   musopen  Recordings Musopen released into the public domain.
//   ccby  Kevin MacLeod (incompetech.com), Creative Commons Attribution 4.0.
// Lengths are in seconds and drive the shared schedule, so everyone hears the same moment of a song.
// The worker only checks that station and track numbers are in range (worker/src/hangout.js STATIONS).

export type Lic = 'pd' | 'musopen' | 'ccby';
export type Track = { t: string; by: string; len: number; src: string; lic: Lic; year?: number };
export type Station = { id: string; name: string; tracks: Track[] };

const KM = 'Kevin MacLeod';
const km = (item: string, folder: string, rows: [number, string, number][]): Track[] =>
  rows.map(([n, t, len]) => ({ t, by: KM, len, lic: 'ccby' as const, src: `${item}/${folder}/Kevin MacLeod - ${String(n).padStart(2, '0')} - ${t}.mp3` }));

export const STATIONS: Station[] = [
  {
    id: 'noir', name: 'After hours',
    tracks: km('Kevin-MacLeod_Film-Noire_2014_FullAlbum', 'Film Noire', [
      [6, 'Cool Vibes', 218.38], [5, 'Bass Walker', 161.54], [12, 'Night on the Docks', 174.08], [7, 'Covert Affair', 194.19],
      [15, 'Sidewalk Shade', 157.6], [8, 'Dances and Dames', 146.83], [11, 'I Knew a Guy', 166.97], [1, 'Comfortable Mystery Part 1', 236.46],
      [9, 'Enigma', 151.93], [13, 'On the Ground', 159.11],
    ]),
  },
  {
    id: 'hot', name: '1920s jazz and blues',
    tracks: [
      { t: 'Tears', by: "King Oliver's Jazz Band, with Louis Armstrong", year: 1923, len: 199, src: "78_tears_king-olivers-jazz-band-hardin-armstrong-joe-oliver-louis-armstrong-johnny-do_gbia0001053a/Tears - King Oliver's Jazz Band - Hardin.mp3" },
      { t: 'Riverboat Shuffle', by: 'Wolverine Orchestra, with Bix Beiderbecke', year: 1924, len: 160, src: '78_riverbeat-shuffle_wolverine-orchestra-carmichael_gbia0009181a/Riverbeat Shuffle - Wolverine Orchestra - Carmichael.mp3' },
      { t: "Cake Walkin' Babies", by: 'Clarence Williams Blue Five, with Louis Armstrong and Sidney Bechet', year: 1925, len: 189, src: "78_cake-walkin-babies_louis-armstrong-clarence-williams-blue-five-louis-armstrong-sid_gbia0190850a/CAKE WALKIN' BABIES - LOUIS ARMSTRONG - CLARENCE WILLIAMS BLUE FIVE.mp3" },
      { t: "Ory's Creole Trombone", by: "Kid Ory's Sunshine Orchestra", year: 1922, len: 203, src: "78_orys-creole-trombone_kid-orys-sunshine-orchestra-papa-mutt-carey-kid-ory-dink-joh_gbia0215087a/ORY'S CREOLE TROMBONE - KID ORY'S SUNSHINE ORCHESTRA.mp3" },
      { t: 'King Porter', by: 'King Oliver and Jelly Roll Morton', year: 1924, len: 157, src: '78_king-porter_king-oliver-jelly-roll-morton-morton_gbia0431999b/KING PORTER - KING OLIVER - JELLY ROLL MORTON.mp3' },
      { t: "The Meanest Kind O'Blues", by: 'Fletcher Henderson and His Orchestra', year: 1924, len: 199, src: "78_the-meanest-kind-oblues_fletcher-henderson-and-his-orchestra-jackson_gbia0039170b/The Meanest Kind O'Blues - Fletcher Henderson and His Orchestra.mp3" },
      { t: "Zulu's Ball", by: "King Oliver's Creole Jazz Band", year: 1923, len: 153, src: "78_zulus-ball_king-olivers-creole-jazz-band_gbia0366412a/ZULU'S BALL - KING OLIVER'S CREOLE JAZZ BAND.mp3" },
      { t: 'Copenhagen', by: 'Wolverine Orchestra, with Bix Beiderbecke', year: 1924, len: 157, src: '78_copenhagen_wolverine-orchestra-davis_gbia0009180b/Copenhagen - Wolverine Orchestra - Davis.mp3' },
      { t: 'Perfect Rag', by: 'Jelly Roll Morton', year: 1924, len: 167, src: '78_perfect-rag_ferdinand-jelly-roll-morton_gbia0364851b/PERFECT RAG - FERDINAND "JELLY-ROLL" MORTON.mp3' },
      { t: 'Yellow Dog Blues', by: "Bessie Smith with Henderson's Hot Six", year: 1925, len: 190.5, src: "78_yellow-dog-blues_bessie-smith-hendersons-hot-six_gbia0464774a/Yellow Dog Blues - BESSIE SMITH - Henderson's Hot Six.mp3" },
      { t: 'Careless Love Blues', by: 'Bessie Smith, with Louis Armstrong', year: 1925, len: 215, src: '78_careless-love-blues_bessie-smith-w-c-handy-fletcher-henderson-l-armstrong-c-green_gbia3043091a/CARELESS LOVE BLUES - BESSIE SMITH - W. C. Handy.mp3' },
      { t: 'Society Blues', by: "Kid Ory's Sunshine Orchestra", year: 1922, len: 192.3, src: "78_society-blues_kid-orys-sunshine-orchestra-papa-mutt-carey-kid-ory-dink-johnson-fre_gbia0215087b/SOCIETY BLUES - KID ORY'S SUNSHINE ORCHESTRA.mp3" },
      { t: 'All the Wrongs You Done to Me', by: 'Clarence Williams Blue Five, with Louis Armstrong', year: 1924, len: 185, src: '78_all-the-wrongs-you-done-to-me_louis-armstrong-clarence-williams-blue-five-louis-arm_gbia0190834b/ALL THE WRONGS YOU DONE TO ME - LOUIS ARMSTRONG.mp3' },
    ].map((x) => ({ ...x, lic: 'pd' as const })),
  },
  {
    id: 'bossa', name: 'Bossa and samba',
    tracks: km('Kevin-MacLeod_Teh-Jazzes_2017_FullAlbum', 'Teh Jazzes', [
      [2, 'Bossa Antigua', 283.35], [1, 'Backbay Lounge', 266.55], [4, 'Samba Isobel', 250.17], [3, 'Apero Hour', 283.04],
      [6, 'Crinoline Dreams', 246.44], [10, 'Smooth Lovin’', 259.4], [7, 'Jazz Brunch', 323.11], [8, 'Deuces', 190.8], [9, 'Hard Boiled', 181.03],
    ]),
  },
  {
    id: 'lounge', name: 'Ultralounge',
    tracks: km('Kevin-MacLeod_Disco-Ultralounge_2014_FullAlbum', 'Disco Ultralounge', [
      [1, 'Airport Lounge', 307.67], [11, 'George Street Shuffle', 268.3], [15, 'Moon Lounge Omicron Prime', 224.44], [12, 'Kool Kats', 200.78],
      [5, 'Chill', 230.56], [16, 'Overcast', 228.08], [9, 'Disco Lounge', 253.15], [14, 'Mining by Moonlight', 203.66],
      [13, 'Local Forecast - Elevator', 189.2], [18, 'Soporific', 290.19], [4, 'Babylon', 255.29], [7, 'Daybreak', 200.7],
    ]),
  },
  {
    id: 'neon', name: 'Neon nights',
    tracks: km('Kevin-MacLeod_Miami-Nights_2018_FullAlbum', 'Miami Nights', [
      [5, 'Mystery Sax', 275.36], [1, 'Miami Nights (Main Theme)', 201.2], [3, 'Andrea’s Theme', 217.39], [4, 'Hiding Your Reality', 192.97],
      [8, 'I Can Feel It Coming', 215.17], [2, 'Jet Fueled Vixen', 159.66], [6, 'Outfoxing the Fox', 175.46], [11, 'Street Party', 172.7],
    ]),
  },
  {
    id: 'piano', name: 'Late piano',
    tracks: [
      ['Nocturne Op. 9 no. 2', 'Nocturne Op. 9 no. 2 in E flat major.mp3', 276],
      ['Nocturne Op. 27 no. 1', 'Nocturne Op. 27 no. 1 in C sharp minor.mp3', 352],
      ['Nocturne Op. 15 no. 1', 'Nocturne Op. 15 no. 1 In F major.mp3', 305],
      ['Nocturne Op. 55 no. 1', 'Nocturne Op. 55 no. 1 in F minor.mp3', 316],
      ['Nocturne Op. 32 no. 1', 'Nocturne Op. 32 no. 1 in B major.mp3', 301],
      ['Nocturne in C sharp minor', "Nocturne B. 49 in C sharp minor 'Lento con gran espressione' (1).mp3", 238],
      ['Nocturne Op. 48 no. 1', 'Nocturne Op. 48 no. 1 in C minor.mp3', 379],
      ['Nocturne Op. 62 no. 2', 'Nocturne Op. 62 no. 2 in E major.mp3', 339],
      ['Nocturne Op. 72 no. 1', 'NocturneOp.72No.1InEMinor.mp3', 272],
    ].map(([t, f, len]) => ({ t: `Chopin, ${t}`, by: 'Musopen', len: len as number, lic: 'musopen' as const, src: `musopen-chopin/${f}` })),
  },
];

/** The house band plays generated music on each visitor's own device (not streamed, not synced). */
export const HOUSE = STATIONS.length;

export const trackUrl = (tr: Track) => 'https://archive.org/download/' + tr.src.split('/').map(encodeURIComponent).join('/');

export const credit = (tr: Track) =>
  tr.lic === 'ccby' ? `“${tr.t}” Kevin MacLeod (incompetech.com), CC BY 4.0`
  : tr.lic === 'musopen' ? `${tr.t}. Musopen recording, public domain`
  : `${tr.by}, ${tr.year}. Public domain recording, Great 78 Project`;

/** Where a station is now: the track and how far into it, given who started what and when. */
export function scheduleAt(s: number, k: number, at: number, now: number) {
  const tr = STATIONS[s].tracks; const n = tr.length;
  const total = tr.reduce((a, b) => a + b.len, 0);
  let e = ((now - at) / 1000) % total; if (e < 0) e += total;
  let i = ((k % n) + n) % n;
  while (e >= tr[i].len) { e -= tr[i].len; i = (i + 1) % n; }
  return { i, off: e, left: tr[i].len - e };
}
