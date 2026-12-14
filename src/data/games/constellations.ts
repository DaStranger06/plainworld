// Real star positions for the Night sky game: right ascension in hours, declination in degrees
// (J2000, rounded). Lines follow the common stick figures used in star atlases.
// The page projects each figure flat around its centre, east to the left as on a real sky chart.

export interface Star { n: string; ra: number; dec: number; mag: number }
export interface Constellation { id: string; name: string; meaning: string; find: string; stars: Star[]; lines: [number, number][]; url: string }

export const CONSTELLATIONS: Constellation[] = [
  {
    id: 'orion', name: 'Orion', meaning: 'The hunter',
    find: 'The three stars of the belt sit in a short straight row. Orion is on the celestial equator, so it can be seen from every inhabited continent, best on evenings from December to March.',
    stars: [
      { n: 'Betelgeuse', ra: 5.919, dec: 7.41, mag: 0.5 }, { n: 'Bellatrix', ra: 5.419, dec: 6.35, mag: 1.6 },
      { n: 'Alnitak', ra: 5.679, dec: -1.94, mag: 1.8 }, { n: 'Alnilam', ra: 5.604, dec: -1.2, mag: 1.7 },
      { n: 'Mintaka', ra: 5.533, dec: -0.3, mag: 2.2 }, { n: 'Saiph', ra: 5.796, dec: -9.67, mag: 2.1 },
      { n: 'Rigel', ra: 5.242, dec: -8.2, mag: 0.1 }, { n: 'Meissa', ra: 5.585, dec: 9.93, mag: 3.4 },
    ],
    lines: [[7, 0], [7, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]],
    url: 'https://en.wikipedia.org/wiki/Orion_(constellation)',
  },
  {
    id: 'big-dipper', name: 'The Big Dipper', meaning: 'Part of Ursa Major, the great bear',
    find: 'Seven bright stars make a ladle. The two stars at the end of the bowl point to Polaris, the North Star. North of about 41 degrees latitude it never sets.',
    stars: [
      { n: 'Dubhe', ra: 11.062, dec: 61.75, mag: 1.8 }, { n: 'Merak', ra: 11.031, dec: 56.38, mag: 2.4 },
      { n: 'Phecda', ra: 11.897, dec: 53.69, mag: 2.4 }, { n: 'Megrez', ra: 12.257, dec: 57.03, mag: 3.3 },
      { n: 'Alioth', ra: 12.9, dec: 55.96, mag: 1.8 }, { n: 'Mizar', ra: 13.399, dec: 54.93, mag: 2.2 },
      { n: 'Alkaid', ra: 13.792, dec: 49.31, mag: 1.9 },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
    url: 'https://en.wikipedia.org/wiki/Big_Dipper',
  },
  {
    id: 'cassiopeia', name: 'Cassiopeia', meaning: 'A queen in Greek myth',
    find: 'Five stars make a W, or an M when it is upside down. It sits across Polaris from the Big Dipper, so when one is low the other is high.',
    stars: [
      { n: 'Caph', ra: 0.153, dec: 59.15, mag: 2.3 }, { n: 'Schedar', ra: 0.675, dec: 56.54, mag: 2.2 },
      { n: 'Gamma Cassiopeiae', ra: 0.945, dec: 60.72, mag: 2.4 }, { n: 'Ruchbah', ra: 1.43, dec: 60.24, mag: 2.7 },
      { n: 'Segin', ra: 1.907, dec: 63.67, mag: 3.4 },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
    url: 'https://en.wikipedia.org/wiki/Cassiopeia_(constellation)',
  },
  {
    id: 'cygnus', name: 'Cygnus', meaning: 'The swan, also called the Northern Cross',
    find: 'A long cross lying along the Milky Way. Deneb, at the swan’s tail, is one corner of the Summer Triangle with Vega and Altair.',
    stars: [
      { n: 'Deneb', ra: 20.69, dec: 45.28, mag: 1.3 }, { n: 'Sadr', ra: 20.37, dec: 40.26, mag: 2.2 },
      { n: 'Eta Cygni', ra: 19.938, dec: 35.08, mag: 3.9 }, { n: 'Albireo', ra: 19.512, dec: 27.96, mag: 3.1 },
      { n: 'Gienah', ra: 20.77, dec: 33.97, mag: 2.5 }, { n: 'Zeta Cygni', ra: 21.216, dec: 30.23, mag: 3.2 },
      { n: 'Delta Cygni', ra: 19.75, dec: 45.13, mag: 2.9 },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6]],
    url: 'https://en.wikipedia.org/wiki/Cygnus_(constellation)',
  },
  {
    id: 'crux', name: 'The Southern Cross', meaning: 'Crux, the smallest of the 88 constellations',
    find: 'Four bright stars make a small kite-shaped cross, with a fainter fifth off-centre. It is on the flags of Australia, New Zealand, Brazil, Samoa and Papua New Guinea.',
    stars: [
      { n: 'Acrux', ra: 12.443, dec: -63.1, mag: 0.8 }, { n: 'Mimosa', ra: 12.795, dec: -59.69, mag: 1.3 },
      { n: 'Gacrux', ra: 12.519, dec: -57.11, mag: 1.6 }, { n: 'Imai', ra: 12.252, dec: -58.75, mag: 2.8 },
      { n: 'Ginan', ra: 12.356, dec: -60.4, mag: 3.6 },
    ],
    lines: [[2, 0], [1, 3]],
    url: 'https://en.wikipedia.org/wiki/Crux',
  },
  {
    id: 'leo', name: 'Leo', meaning: 'The lion',
    find: 'A backwards question mark, called the Sickle, makes the lion’s head and mane, with bright Regulus at its foot. A triangle of stars behind it is the tail end.',
    stars: [
      { n: 'Regulus', ra: 10.139, dec: 11.97, mag: 1.4 }, { n: 'Eta Leonis', ra: 10.122, dec: 16.76, mag: 3.5 },
      { n: 'Algieba', ra: 10.333, dec: 19.84, mag: 2.1 }, { n: 'Adhafera', ra: 10.278, dec: 23.42, mag: 3.4 },
      { n: 'Rasalas', ra: 9.879, dec: 26.01, mag: 3.9 }, { n: 'Epsilon Leonis', ra: 9.764, dec: 23.77, mag: 3.0 },
      { n: 'Zosma', ra: 11.235, dec: 20.52, mag: 2.6 }, { n: 'Chertan', ra: 11.237, dec: 15.43, mag: 3.3 },
      { n: 'Denebola', ra: 11.818, dec: 14.57, mag: 2.1 },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 8], [8, 7], [7, 0]],
    url: 'https://en.wikipedia.org/wiki/Leo_(constellation)',
  },
  {
    id: 'lyra', name: 'Lyra', meaning: 'The lyre of Orpheus',
    find: 'Vega, one of the brightest stars in the sky, hangs beside a small parallelogram of fainter stars. Vega was the pole star about 14,000 years ago and will be again in about 12,000 years.',
    stars: [
      { n: 'Vega', ra: 18.616, dec: 38.78, mag: 0.0 }, { n: 'Epsilon Lyrae', ra: 18.739, dec: 39.67, mag: 4.7 },
      { n: 'Zeta Lyrae', ra: 18.746, dec: 37.6, mag: 4.3 }, { n: 'Delta Lyrae', ra: 18.908, dec: 36.9, mag: 4.3 },
      { n: 'Sulafat', ra: 18.982, dec: 32.69, mag: 3.3 }, { n: 'Sheliak', ra: 18.835, dec: 33.36, mag: 3.5 },
    ],
    lines: [[0, 1], [0, 2], [2, 3], [3, 4], [4, 5], [5, 2]],
    url: 'https://en.wikipedia.org/wiki/Lyra',
  },
  {
    id: 'scorpius', name: 'Scorpius', meaning: 'The scorpion',
    find: 'A long hook of stars with red Antares at the heart. It is low in the south for northern viewers in summer and high overhead from the Southern Hemisphere.',
    stars: [
      { n: 'Acrab', ra: 16.09, dec: -19.81, mag: 2.6 }, { n: 'Dschubba', ra: 16.006, dec: -22.62, mag: 2.3 },
      { n: 'Pi Scorpii', ra: 15.981, dec: -26.11, mag: 2.9 }, { n: 'Al Niyat', ra: 16.353, dec: -25.59, mag: 2.9 },
      { n: 'Antares', ra: 16.49, dec: -26.43, mag: 1.0 }, { n: 'Paikauhale', ra: 16.598, dec: -28.22, mag: 2.8 },
      { n: 'Larawag', ra: 16.836, dec: -34.29, mag: 2.3 }, { n: 'Xamidimura', ra: 16.865, dec: -38.05, mag: 3.0 },
      { n: 'Zeta Scorpii', ra: 16.91, dec: -42.36, mag: 3.6 }, { n: 'Eta Scorpii', ra: 17.203, dec: -43.24, mag: 3.3 },
      { n: 'Sargas', ra: 17.622, dec: -43.0, mag: 1.9 }, { n: 'Iota Scorpii', ra: 17.793, dec: -40.13, mag: 3.0 },
      { n: 'Girtab', ra: 17.708, dec: -39.03, mag: 2.4 }, { n: 'Shaula', ra: 17.56, dec: -37.1, mag: 1.6 },
    ],
    lines: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]],
    url: 'https://en.wikipedia.org/wiki/Scorpius',
  },
  // ---- Added 13 Dec 2026 (positions J2000, rounded, from the stars' Wikipedia pages and the Yale Bright Star Catalogue).
  {
    id: 'little-dipper', name: 'The Little Dipper', meaning: 'Part of Ursa Minor, the little bear',
    find: 'Polaris, the North Star, is the end of its handle. Follow the two pointer stars of the Big Dipper’s bowl to find it.',
    stars: [
      { n: 'Polaris', ra: 2.53, dec: 89.26, mag: 2.0 }, { n: 'Yildun', ra: 17.537, dec: 86.59, mag: 4.4 },
      { n: 'Epsilon Ursae Minoris', ra: 16.766, dec: 82.04, mag: 4.2 }, { n: 'Zeta Ursae Minoris', ra: 15.734, dec: 77.79, mag: 4.3 },
      { n: 'Kochab', ra: 14.845, dec: 74.16, mag: 2.1 }, { n: 'Pherkad', ra: 15.345, dec: 71.83, mag: 3.0 },
      { n: 'Eta Ursae Minoris', ra: 16.292, dec: 75.76, mag: 5.0 },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
    url: 'https://en.wikipedia.org/wiki/Ursa_Minor',
  },
  {
    id: 'gemini', name: 'Gemini', meaning: 'The twins',
    find: 'Two bright stars side by side, Castor and Pollux, are the twins’ heads. Look north-east of Orion on winter evenings.',
    stars: [
      { n: 'Castor', ra: 7.577, dec: 31.89, mag: 1.6 }, { n: 'Pollux', ra: 7.755, dec: 28.03, mag: 1.1 },
      { n: 'Mebsuta', ra: 6.732, dec: 25.13, mag: 3.0 }, { n: 'Tejat', ra: 6.383, dec: 22.51, mag: 2.9 },
      { n: 'Wasat', ra: 7.335, dec: 21.98, mag: 3.5 }, { n: 'Mekbuda', ra: 7.068, dec: 20.57, mag: 3.9 },
      { n: 'Alhena', ra: 6.629, dec: 16.4, mag: 1.9 }, { n: 'Propus', ra: 6.248, dec: 22.51, mag: 3.3 },
    ],
    lines: [[0, 2], [2, 3], [3, 7], [1, 4], [4, 5], [5, 6], [0, 1]],
    url: 'https://en.wikipedia.org/wiki/Gemini_(constellation)',
  },
  {
    id: 'taurus', name: 'Taurus', meaning: 'The bull',
    find: 'A small V of stars, the Hyades, makes the bull’s face, with orange Aldebaran as its eye. Follow Orion’s belt up and to the right.',
    stars: [
      { n: 'Aldebaran', ra: 4.599, dec: 16.51, mag: 0.9 }, { n: 'Theta Tauri', ra: 4.478, dec: 15.87, mag: 3.4 },
      { n: 'Gamma Tauri', ra: 4.33, dec: 15.63, mag: 3.7 }, { n: 'Delta Tauri', ra: 4.382, dec: 17.54, mag: 3.8 },
      { n: 'Ain', ra: 4.477, dec: 19.18, mag: 3.5 }, { n: 'Elnath', ra: 5.438, dec: 28.61, mag: 1.7 },
      { n: 'Tianguan', ra: 5.627, dec: 21.14, mag: 3.0 },
    ],
    lines: [[2, 1], [1, 0], [0, 6], [2, 3], [3, 4], [4, 5]],
    url: 'https://en.wikipedia.org/wiki/Taurus_(constellation)',
  },
  {
    id: 'pegasus', name: 'The Great Square of Pegasus', meaning: 'The winged horse',
    find: 'Four stars of similar brightness make a big, nearly empty square, high on autumn evenings in the north.',
    stars: [
      { n: 'Markab', ra: 23.079, dec: 15.21, mag: 2.5 }, { n: 'Scheat', ra: 23.063, dec: 28.08, mag: 2.4 },
      { n: 'Alpheratz', ra: 0.14, dec: 29.09, mag: 2.1 }, { n: 'Algenib', ra: 0.22, dec: 15.18, mag: 2.8 },
      { n: 'Homam', ra: 22.691, dec: 10.83, mag: 3.4 }, { n: 'Biham', ra: 22.17, dec: 6.2, mag: 3.5 },
      { n: 'Enif', ra: 21.736, dec: 9.88, mag: 2.4 },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 5], [5, 6]],
    url: 'https://en.wikipedia.org/wiki/Pegasus_(constellation)',
  },
  {
    id: 'aquila', name: 'Aquila', meaning: 'The eagle',
    find: 'Bright Altair sits between two fainter stars in a short line. It is one corner of the Summer Triangle, with Vega and Deneb.',
    stars: [
      { n: 'Altair', ra: 19.846, dec: 8.87, mag: 0.8 }, { n: 'Tarazed', ra: 19.771, dec: 10.61, mag: 2.7 },
      { n: 'Alshain', ra: 19.922, dec: 6.41, mag: 3.7 }, { n: 'Okab', ra: 19.09, dec: 13.86, mag: 3.0 },
      { n: 'Delta Aquilae', ra: 19.425, dec: 3.11, mag: 3.4 }, { n: 'Lambda Aquilae', ra: 19.104, dec: -4.88, mag: 3.4 },
      { n: 'Theta Aquilae', ra: 20.188, dec: -0.82, mag: 3.2 },
    ],
    lines: [[3, 1], [1, 0], [0, 2], [0, 4], [4, 5], [2, 6]],
    url: 'https://en.wikipedia.org/wiki/Aquila_(constellation)',
  },
  {
    id: 'corona-borealis', name: 'Corona Borealis', meaning: 'The northern crown',
    find: 'A small half-circle of stars, like a tiara, between bright Arcturus and Vega on spring and summer evenings.',
    stars: [
      { n: 'Iota Coronae Borealis', ra: 16.024, dec: 29.85, mag: 4.9 }, { n: 'Epsilon Coronae Borealis', ra: 15.96, dec: 26.88, mag: 4.1 },
      { n: 'Delta Coronae Borealis', ra: 15.827, dec: 26.07, mag: 4.6 }, { n: 'Gamma Coronae Borealis', ra: 15.712, dec: 26.3, mag: 3.8 },
      { n: 'Alphecca', ra: 15.578, dec: 26.71, mag: 2.2 }, { n: 'Nusakan', ra: 15.464, dec: 29.11, mag: 3.7 },
      { n: 'Theta Coronae Borealis', ra: 15.549, dec: 31.36, mag: 4.1 },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
    url: 'https://en.wikipedia.org/wiki/Corona_Borealis',
  },
  {
    id: 'teapot', name: 'The Teapot', meaning: 'Part of Sagittarius, the archer',
    find: 'Eight stars make a teapot with a spout and handle, low in the south on northern summer evenings. The Milky Way rises from its spout like steam.',
    stars: [
      { n: 'Alnasl', ra: 18.097, dec: -30.42, mag: 3.0 }, { n: 'Kaus Media', ra: 18.35, dec: -29.83, mag: 2.7 },
      { n: 'Kaus Australis', ra: 18.403, dec: -34.38, mag: 1.8 }, { n: 'Kaus Borealis', ra: 18.466, dec: -25.42, mag: 2.8 },
      { n: 'Phi Sagittarii', ra: 18.761, dec: -26.99, mag: 3.2 }, { n: 'Nunki', ra: 18.921, dec: -26.3, mag: 2.1 },
      { n: 'Ascella', ra: 19.044, dec: -29.88, mag: 2.6 }, { n: 'Tau Sagittarii', ra: 19.116, dec: -27.67, mag: 3.3 },
    ],
    lines: [[0, 1], [1, 2], [0, 2], [1, 3], [3, 4], [1, 4], [4, 6], [2, 6], [4, 5], [5, 7], [7, 6]],
    url: 'https://en.wikipedia.org/wiki/Sagittarius_(constellation)',
  },
];
