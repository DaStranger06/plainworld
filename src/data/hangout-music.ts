// The Hangout jukebox: real recordings, streamed from the Internet Archive (archive.org/download).
// Every track is public domain or Creative Commons Attribution, and the jukebox shows its credit.
//   pd    US public domain: sound recordings published before 1926 (Music Modernization Act; 1925
//         recordings entered the public domain on 1 January 2026) of compositions published before 1931.
//         Source: the Great 78 Project transfers on the Internet Archive.
//   musopen  Recordings Musopen released into the public domain.
//   ccby  Kevin MacLeod (incompetech.com), Creative Commons Attribution 4.0.
//   ccbync  Blue Dot Sessions, Creative Commons Attribution-NonCommercial 4.0. Sekai carries no
//         ads and sells nothing; if that ever changes, these records must come out.
// Lengths are in seconds and drive the shared schedule, so everyone hears the same moment of a song.
// The worker only checks that station and track numbers are in range (worker/src/hangout.js STATIONS).

export type Lic = 'pd' | 'musopen' | 'ccby' | 'ccbync';
export type Track = { t: string; by: string; len: number; src: string; lic: Lic; year?: number };
/** A record in the crate. `cover` drives the sleeve art drawn in hangout-covers.ts. */
export type Cover = { bg: string; ink: string; a: string; b: string; motif: 'moon' | 'bars' | 'dots' | 'mesa' | 'keys' | 'rings' | 'wave' | 'stripes' | 'grid' | 'palm' | 'stars' | 'glass' | 'three' | 'cat' | 'steps' | 'awning' | 'crown' };
export type Station = { id: string; name: string; artist: string; tracks: Track[]; cover: Cover;
  /** Newly added: shown first in the crate with a "New" corner. Clear it when the next batch arrives. */
  fresh?: boolean };

const KM = 'Kevin MacLeod';
const BD = 'Blue Dot Sessions';
const bd = (item: string, rows: [number, string, number][]): Track[] =>
  rows.map(([n, t, len]) => ({ t, by: BD, len, lic: 'ccbync' as const, src: `${item}/${String(n).padStart(2, '0')} - ${t}.mp3` }));
const km = (item: string, folder: string, rows: [number, string, number][]): Track[] =>
  rows.map(([n, t, len]) => ({ t, by: KM, len, lic: 'ccby' as const, src: `${item}/${folder}/Kevin MacLeod - ${String(n).padStart(2, '0')} - ${t}.mp3` }));

export const STATIONS: Station[] = [
  {
    id: 'cafe-dust', name: 'Cafe Dust', artist: BD,
    cover: { bg: '#e9b334', ink: '#1d1a22', a: '#c8402e', b: '#f1e8d4', motif: 'moon' },
    tracks: bd('blue-dot-sessions-cafe-dust', [
      [2, 'Amber Streetlight', 248.61], [3, 'Backlit Radio', 201.74], [1, '3 Top', 288.78], [4, 'BluGreen Dream', 242.13],
      [5, 'Clean Clean Counter', 250.23], [6, 'Ever Falling', 225.78], [7, 'Eyes Closed', 244.66], [8, 'Light Pollution', 204.64],
      [9, 'Lunar Crush', 235.76], [10, 'Pepper Shaker', 223.56], [11, 'Popsicle Sticks', 271.8], [12, 'Seed Pod Shadow', 247.69],
    ]),
  },
  {
    id: 'hot', name: 'Hot Jazz 1922–25', artist: 'Various artists',
    cover: { bg: '#c8402e', ink: '#1d1a22', a: '#f1e8d4', b: '#e9b334', motif: 'bars' },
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
    id: 'dime-store', name: 'Dime Store', artist: BD,
    cover: { bg: '#2c4fc2', ink: '#f1e8d4', a: '#e9b334', b: '#16193a', motif: 'grid' },
    tracks: bd('blue-dot-sessions-dime-store', [
      [1, 'Bossa Cova', 154.83], [2, 'Genny', 233.09], [3, 'Gibbian', 170.53], [4, 'Jimeno', 182.57], [5, 'Jokoia', 151.9], [6, 'Migi', 139.55],
      [7, 'PinkSpackle', 168.88], [8, 'Postbox 220', 142.03], [9, 'Postbox 3', 144.51], [10, 'Postbox Facto', 211.83], [11, 'Tassle K', 135.03],
    ]),
  },
  {
    id: 'balloonist', name: 'The Balloonist', artist: BD,
    cover: { bg: '#d9672f', ink: '#f4d9a8', a: '#f4d9a8', b: '#7a2a2a', motif: 'mesa' },
    tracks: bd('blue-dot-sessions-the-balloonist', [
      [5, 'Heartland Flyer', 154.33], [2, 'Color Country', 173.04], [1, 'Bombadore', 145.16], [3, 'Glass Beads', 176.4], [4, 'Great Great Lengths', 156.45],
      [6, 'Loopy', 137.35], [7, 'Perspiration', 138.74], [8, 'Skyway', 120.27], [9, 'The Basket', 222.67], [10, 'UpUpUp and Over', 151.59],
    ]),
  },
  {
    id: 'noir', name: 'Film Noire', artist: KM,
    cover: { bg: '#1d1a22', ink: '#f1e8d4', a: '#c8402e', b: '#3a3446', motif: 'stripes' },
    tracks: km('Kevin-MacLeod_Film-Noire_2014_FullAlbum', 'Film Noire', [
      [6, 'Cool Vibes', 218.38], [5, 'Bass Walker', 161.54], [12, 'Night on the Docks', 174.08], [7, 'Covert Affair', 194.19],
      [15, 'Sidewalk Shade', 157.6], [8, 'Dances and Dames', 146.83], [11, 'I Knew a Guy', 166.97], [1, 'Comfortable Mystery Part 1', 236.46],
      [9, 'Enigma', 151.93], [13, 'On the Ground', 159.11],
    ]),
  },
  {
    id: 'kroket', name: 'Kroket', artist: BD,
    cover: { bg: '#1f8a86', ink: '#f1e8d4', a: '#e9b334', b: '#0f4a4c', motif: 'rings' },
    tracks: bd('blue-dot-sessions-kroket', [
      [3, 'Elder Patat', 254.04], [1, 'Almondbiter', 136.28], [2, 'Drensel', 182.13], [5, 'Limburgse', 210.31], [6, 'Lofoten Eggels', 155.3],
      [7, 'RG Beir', 173.77], [8, 'RG Terra', 209.27], [9, 'Runerode Ruller', 135.78], [10, 'Smulbrod', 188.26], [11, 'Snotop', 204.46], [12, 'Und Galaxe', 146.05],
    ]),
  },
  {
    id: 'bossa', name: 'Teh Jazzes', artist: KM,
    cover: { bg: '#f1e8d4', ink: '#1d1a22', a: '#1f8a86', b: '#e9b334', motif: 'palm' },
    tracks: km('Kevin-MacLeod_Teh-Jazzes_2017_FullAlbum', 'Teh Jazzes', [
      [2, 'Bossa Antigua', 283.35], [1, 'Backbay Lounge', 266.55], [4, 'Samba Isobel', 250.17], [3, 'Apero Hour', 283.04],
      [6, 'Crinoline Dreams', 246.44], [10, 'Smooth Lovin’', 259.4], [7, 'Jazz Brunch', 323.11], [8, 'Deuces', 190.8], [9, 'Hard Boiled', 181.03],
    ]),
  },
  {
    id: 'little-rock', name: 'Little Rock', artist: BD,
    cover: { bg: '#7a2a2a', ink: '#f1e8d4', a: '#e9b334', b: '#4a1717', motif: 'grid' },
    tracks: bd('blue-dot-sessions-little-rock', [
      [1, 'Bauxite', 265.87], [2, 'Fifteen Street', 163.16], [3, 'Gaddy', 186.7], [4, 'KeoKeo', 182.83], [5, 'Maldoc', 171.68],
      [6, 'Nothing Nothing at All', 221.28], [7, 'Raintop', 119.46], [8, 'Willow Belle', 175.8],
    ]),
  },
  {
    id: 'neon', name: 'Miami Nights', artist: KM,
    cover: { bg: '#2a1840', ink: '#ff7ab8', a: '#5fe7ff', b: '#ff4fa3', motif: 'wave' },
    tracks: km('Kevin-MacLeod_Miami-Nights_2018_FullAlbum', 'Miami Nights', [
      [5, 'Mystery Sax', 275.36], [1, 'Miami Nights (Main Theme)', 201.2], [3, 'Andrea’s Theme', 217.39], [4, 'Hiding Your Reality', 192.97],
      [8, 'I Can Feel It Coming', 215.17], [2, 'Jet Fueled Vixen', 159.66], [6, 'Outfoxing the Fox', 175.46], [11, 'Street Party', 172.7],
    ]),
  },
  {
    id: 'piano', name: 'Nocturnes', artist: 'Chopin, played for Musopen',
    cover: { bg: '#16193a', ink: '#f1e8d4', a: '#e9b334', b: '#2c4fc2', motif: 'stars' },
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
  {
    id: 'blue-hour', name: 'Blue Hour 1923–24', artist: 'Various artists',
    cover: { bg: '#1d2a44', ink: '#f1e8d4', a: '#c8402e', b: '#e9b334', motif: 'rings' },
    tracks: [
      { t: 'Oh! Baby', by: 'Wolverine Orchestra, with Bix Beiderbecke', year: 1924, len: 147, src: '78_oh-baby_wolverine-orchestra-de-sylva-donaldson_gbia0009180a/Oh! Baby - Wolverine Orchestra - De Sylva.mp3' },
      { t: 'Lenox Avenue Shuffle', by: 'Texas Blues Destroyers', year: 1924, len: 190.18, src: '78_lenox-avenue-shuffle_texas-blues-destroyers-ray-miley_gbia0418927a/Lenox Avenue Shuffle - Texas Blues Destroyers.mp3' },
      { t: 'The Great White Way Blues', by: 'The Original Memphis Five', year: 1923, len: 187.1, src: '78_the-great-white-way-blues_the-original-memphis-five-signorelli-napoleon_gbia0133951b/THE GREAT WHITE WAY BLUES - The Original Memphis Five.mp3' },
      { t: 'St. Louis Blues', by: 'Chicago De Lux Orchestra', year: 1924, len: 193, src: '78_st-louis-blues_chicago-de-lux-orchestra_gbia0201007a/St. Louis Blues - Chicago De Lux Orchestra.mp3' },
      { t: 'Mean Mean Mama', by: 'Original Indiana Five', year: 1923, len: 183, src: '78_mean-mean-mama_original-indiana-five-young-squires_gbia0027792a/Mean Mean Mama - Original Indiana Five - Young.mp3' },
      { t: 'Mean Blues', by: 'Varsity Eight', year: 1924, len: 197, src: '78_mean-blues-blues-mezquinos_varsity-eight-smythe-gillham_gbia0022871a/Mean Blues (Blues Mezquinos) - Varsity Eight.mp3' },
      { t: 'Red Hot Mamma', by: 'Georgia Melodians', year: 1924, len: 237.22, src: '78_red-hot-mamma_georgia-melodians-gilbert-wells-bud-cooper-fred-rose_gbia0299759a/RED HOT MAMMA - GEORGIA MELODIANS - Gilbert Wells.mp3' },
      { t: 'Weary Blues', by: "Cope Harvey's Orchestra", year: 1924, len: 210, src: "78_weary-blues_stark-cope-harveys-orch._gbia0000426a/Weary Blues - Stark - Cope Harvey's Orch..mp3" },
      { t: 'Lovey Came Back', by: 'Original Memphis Five', year: 1923, len: 181, src: '78_lovey-came-back_original-memphis-five-young-lewis-handman_gbia0182113a/LOVEY CAME BACK - ORIGINAL MEMPHIS FIVE - Young.mp3' },
      { t: "Somebody's Wrong", by: 'New Synco Jazz Band', year: 1923, len: 200, src: "78_somebodys-wrong_new-synco-jazz-band-marshall-egan-whiting_gbia0027934b/Somebody's Wrong - New Synco Jazz Band - Marshall.mp3" },
    ].map((x) => ({ ...x, lic: 'pd' as const })),
  },
  {
    id: 'vermouth', name: 'Vermouth', artist: BD, fresh: true,
    cover: { bg: '#4a1c22', ink: '#f4d9a8', a: '#d9672f', b: '#f4d9a8', motif: 'glass' },
    tracks: bd('blue-dot-sessions-vermouth', [
      [10, 'Lowball', 167.55], [2, 'Chai Belltini', 211.64], [5, 'Gin Boheme', 157.41], [8, 'Ice Tumbler', 163.29], [3, 'Chaunce Libertine', 213.6], [6, 'Glass Stopper', 143.62],
      [1, 'Calgary Sweeps', 129.15], [4, 'Cran Ras', 113.01], [7, 'Hardtop Rocks', 214.75], [9, 'Laisse Valse', 138.58], [11, 'Luka 75', 139.42], [12, 'Single Still', 166.66],
    ]),
  },
  {
    id: 'tinytiny-trio', name: 'TinyTiny Trio', artist: BD, fresh: true,
    cover: { bg: '#f1e8d4', ink: '#1d1a22', a: '#2c4fc2', b: '#c8402e', motif: 'three' },
    tracks: bd('blue-dot-sessions-tinytiny-trio', [
      [3, 'Lacquer Groove', 256.03], [1, 'Grey Grey Joe', 311.8], [12, 'Velvet Ladder', 227.5], [2, 'Intermezzo', 129.88], [4, 'Lacrimose', 212.27], [5, 'Laser Focus', 113.55],
      [6, 'Pacing', 221.68], [7, 'Peacetime', 159.32], [8, 'Spins and Never Falls', 225.52], [9, 'The Caspian Sea', 210.52], [10, 'This Our Home', 224.16], [11, 'Tower of Mirrors', 229.83],
    ]),
  },
  {
    id: 'orange-cat', name: 'Orange Cat', artist: BD, fresh: true,
    cover: { bg: '#d9672f', ink: '#1d1a22', a: '#1d1a22', b: '#f4d9a8', motif: 'cat' },
    tracks: bd('blue-dot-sessions-orange-cat', [
      [1, 'Alley Crawler', 251.45], [4, 'Gatinha Rosa', 229.56], [8, 'Pastel de Nata', 295.37], [2, 'Daymaze', 237.9], [3, 'Deixa', 237.79], [5, 'JoDon', 372.48],
      [6, 'Junca', 272.95], [7, 'Lupi', 237.84], [9, 'Stucco Blue', 185.68], [10, 'Stucco Grey', 154.75], [11, 'Tartaruga', 316.42], [12, 'Um Pepino', 282.91],
    ]),
  },
  {
    id: 'skittle', name: 'Skittle', artist: BD, fresh: true,
    cover: { bg: '#7a3a5a', ink: '#f1e8d4', a: '#e9b334', b: '#2a1840', motif: 'steps' },
    tracks: bd('blue-dot-sessions-skittle', [
      [1, 'Allston Night Owl', 177.63], [12, 'Walking Shoes', 185.36], [2, 'Boston Landing', 179.38], [3, 'Copley Beat', 166.03], [4, 'Elmore Heights', 138.79], [5, 'Greylock', 146.68],
      [6, 'Kid Kodi', 159.03], [7, 'OneEightFour', 170.45], [8, 'Pedalrider', 184.71], [9, 'Rodney Skopes', 134.03], [10, 'The Yards', 158.69], [11, 'Three Stories', 133.38],
    ]),
  },
  {
    id: 'sweet-hots', name: 'The Sweet Hots', artist: BD, fresh: true,
    cover: { bg: '#2c4fc2', ink: '#f1e8d4', a: '#c8402e', b: '#f4d9a8', motif: 'awning' },
    tracks: bd('blue-dot-sessions-the-sweet-hots', [
      [2, 'Jat Poure', 179.28], [3, 'Le Marais', 150.99], [4, 'Rue Severine', 158.56], [1, 'Bangolet', 109.61], [5, 'Spot Peter', 188.58], [7, 'Vernouillet', 122.41], [8, 'Via Verre', 154.44],
    ]),
  },
  {
    id: 'blues-queens', name: 'Blues Queens 1922–24', artist: 'Ma Rainey, Ethel Waters, Ida Cox and friends', fresh: true,
    cover: { bg: '#e9b334', ink: '#1d1a22', a: '#7a2a2a', b: '#1d2a44', motif: 'crown' },
    tracks: [
      { t: 'Kind Lovin’ Blues', by: 'Ethel Waters and Joe Smith’s Jazz Masters', year: 1922, len: 186.36, src: "78_kind-lovin-blues_ethel-waters-and-joe-smiths-jazz-masters-waters-mitchell-henders_gbia0363130b/KIND LOVIN' BLUES - ETHEL WATERS And Joe Smith's Jazz Masters.mp3" },
      { t: 'Lucky Rock Blues', by: 'Ma Rainey, with Lovie Austin’s Blues Serenaders', year: 1924, len: 193.08, src: '78_lucky-rock-blues_ma-rainey-lovie-austin-and-her-blues-serenaders-lillie-taylor-ka_gbia0377247b/Lucky Rock Blues - "Ma" Rainey - Lovie Austin and Her Blues Serenaders.mp3' },
      { t: 'Graveyard Dream Blues', by: 'Ida Cox, with Lovie Austin’s Blues Serenaders', year: 1923, len: 183.24, src: '78_graveyard-dream-blues_ida-cox-lovie-austin-and-her-blues-serenaders-tommy-ladnier-j_gbia0385232a/GRAVEYARD DREAM BLUES - Ida Cox - Lovie Austin and her Blues Serenaders.mp3' },
      { t: 'Chirping the Blues', by: 'Alberta Hunter, with Fletcher Henderson', year: 1923, len: 187.32, src: '78_chirping-the-blues_alberta-hunter-fletcher-henderson_gbia0418706a/Chirping The Blues - Alberta Hunter - Fletcher Henderson.mp3' },
      { t: 'Muscle Shoals Blues', by: 'Fats Waller, his first record', year: 1922, len: 201.5, src: '78_muscle-shoals-blues_fats-waller_gbia0388856a/MUSCLE SHOALS BLUES - FATS WALLER.mp3' },
      { t: 'Down South Blues', by: 'Rosa Henderson, with Fletcher Henderson', year: 1923, len: 193, src: '78_down-south-blues_rosa-henderson-waters-henderson-fletcher-henderson_gbia0094501a/Down South Blues - Rosa Henderson - Waters.mp3' },
      { t: 'Four O’Clock Blues', by: 'Lizzie Miles and Her Creole Jazz Hounds', year: 1923, len: 199.1, src: "78_four-oclock-blues_lizzie-miles-and-her-creole-jazz-hounds-dunn-horsley_gbia0253256a/FOUR O'CLOCK BLUES - LIZZIE MILES And Her Creole Jazz Hounds.mp3" },
      { t: 'Working Man Blues', by: 'King Oliver’s Creole Jazz Band', year: 1923, len: 136.63, src: "78_working-man-blues_king-olivers-creole-jazz-band_gbia0366412b/WORKING MAN BLUES - KING OLIVER'S CREOLE JAZZ BAND.mp3" },
      { t: 'Those Dogs of Mine', by: 'Ma Rainey, with Lovie Austin’s Blues Serenaders', year: 1924, len: 196.73, src: '78_those-dogs-of-mine-famous-cornfield-blues_ma-rainey-lovie-austin-and-her-blues_gbia0377247a/Those Dogs Of Mine (Famous Cornfield Blues) - "Ma" Rainey.mp3' },
      { t: 'Give Me That Old Slow Drag', by: 'Trixie Smith and the Jazz Masters', year: 1924, len: 182.54, src: '78_give-me-that-old-slow-drag_trixie-smith-and-the-jazz-masters-tom-delaney_gbia0243365a/Give Me That Old Slow Drag - Trixie Smith and The Jazz Masters.mp3' },
      { t: 'Jazzin’ Babies Blues', by: 'Ethel Waters and Joe Smith’s Jazz Masters', year: 1922, len: 186.82, src: "78_jazzin-babies-blues_ethel-waters-and-joe-smiths-jazz-masters-richard-jones_gbia0363130a/JAZZIN' BABIES BLUES - ETHEL WATERS And Joe Smith's Jazz Masters.mp3" },
      { t: 'Weary Way Blues', by: 'Ida Cox, with Lovie Austin’s Blues Serenaders', year: 1923, len: 173.86, src: '78_weary-way-blues_ida-cox-lovie-austin-and-her-blues-serenaders-tommy-ladnier-jimmy-o_gbia0385232b/WEARY WAY BLUES - Ida Cox - Lovie Austin and her Blues Serenaders.mp3' },
    ].map((x) => ({ ...x, lic: 'pd' as const })),
  },
];

/** The house band plays generated music on each visitor's own device (not streamed, not synced). */
export const HOUSE = STATIONS.length;

export const trackUrl = (tr: Track) => 'https://archive.org/download/' + tr.src.split('/').map(encodeURIComponent).join('/');

export const credit = (tr: Track) =>
  tr.lic === 'ccby' ? `“${tr.t}” Kevin MacLeod (incompetech.com), CC BY 4.0`
  : tr.lic === 'ccbync' ? `“${tr.t}” Blue Dot Sessions, CC BY-NC 4.0`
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

/** A room nobody has steered for this long goes back to the house programme. */
export const PICK_LIFE = 90 * 60 * 1000;
const DAY = 86400000;

/**
 * The day's running order: every song in the crate, shuffled by the UTC date, with no two in a row
 * from the same record. Playing whole records in turn meant a visitor heard one album for forty minutes.
 */
export function programmeOrder(day: number) {
  let h = (day * 2654435761) >>> 0 || 1;
  const rnd = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
  // Deal each record's songs evenly through the order, each record starting at its own random point.
  const deck = STATIONS.flatMap((st, s) => {
    const ks = st.tracks.map((_, k) => k);
    for (let i = ks.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; }
    const from = rnd();
    return ks.map((k, i) => ({ s, k, at: (i + from) / ks.length }));
  }).sort((x, y) => x.at - y.at).map(({ s, k }) => ({ s, k }));
  // Any two neighbours from one record: bring forward the next song from a different one.
  for (let i = 1; i < deck.length; i++) {
    if (deck[i].s !== deck[i - 1].s) continue;
    const j = deck.findIndex((x, n) => n > i && x.s !== deck[i].s);
    if (j > 0) deck.splice(i, 0, ...deck.splice(j, 1));
  }
  return deck;
}

/** The house programme: what the room plays when nobody has picked a record. */
export function programmeAt(now: number) {
  const day = Math.floor(now / DAY);
  if (cached?.day !== day) { const order = programmeOrder(day); cached = { day, order, total: order.reduce((a, x) => a + STATIONS[x.s].tracks[x.k].len, 0) }; }
  let e = ((now - day * DAY) / 1000) % cached.total;
  for (const { s, k } of cached.order) { const { len } = STATIONS[s].tracks[k]; if (e < len) return { s, i: k, off: e, left: len - e }; e -= len; }
  const { s, k } = cached.order[0];
  return { s, i: k, off: 0, left: STATIONS[s].tracks[k].len };
}
let cached: { day: number; order: { s: number; k: number }[]; total: number } | undefined;
