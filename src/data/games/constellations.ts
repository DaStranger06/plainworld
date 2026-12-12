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
];
