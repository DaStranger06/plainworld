// "Guess first" on the front page. Guessing before you see an answer makes it stick better than just
// reading it, even when the guess is wrong (the pretesting effect), and the itch of not knowing yet
// helps memory too (Gruber, Gelman and Ranganath, Neuron, 2014).
// Each guess points at a fact in FACTS (src/data/daily.ts) for its explanation and source.
// log = a slider that moves in steps of ten for answers that span a huge range.
export interface Guess { q: string; a: number; unit: string; min: number; max: number; step?: number; log?: boolean; show?: string; fact: number }

export const GUESSES: Guess[] = [
  { q: 'How many hearts does an octopus have?', a: 3, unit: 'hearts', min: 1, max: 10, fact: 0 },
  { q: 'How many Earth days does Venus take to spin round once?', a: 243, unit: 'days', min: 1, max: 400, fact: 1 },
  { q: 'In which year is teaching at Oxford University first recorded?', a: 1096, unit: '', min: 600, max: 1900, fact: 4 },
  { q: 'How many million years ago did the first sharks swim?', a: 450, unit: 'million years ago', min: 10, max: 1000, step: 10, fact: 5 },
  { q: 'How many minutes does sunlight take to reach you?', a: 8.33, unit: 'minutes', min: 0, max: 60, step: 0.5, show: '8 minutes 20 seconds', fact: 7 },
  { q: 'How hot can a lightning bolt make the air, in °C?', a: 30000, unit: '°C', min: 100, max: 1000000, log: true, show: 'about 30,000 °C', fact: 14 },
  { q: 'By how many centimetres can the Eiffel Tower grow in summer?', a: 15, unit: 'cm', min: 0, max: 100, fact: 10 },
  { q: 'Possible chess games: 10 to the power of what?', a: 120, unit: '', min: 5, max: 200, show: 'about 10 to the power of 120', fact: 9 },
  { q: 'How many trillion bacteria live in and on your body?', a: 38, unit: 'trillion', min: 0, max: 200, show: 'about 38 trillion', fact: 15 },
  { q: 'Bug zappers killed nearly 14,000 insects in one study. How many were biting flies?', a: 31, unit: 'biting flies', min: 1, max: 14000, log: true, show: '31', fact: 18 },
  { q: 'How wide is a neutron star, in kilometres?', a: 20, unit: 'km', min: 1, max: 100000, log: true, show: 'about 20 km', fact: 16 },
  { q: 'How many Earth days is a year on Venus?', a: 225, unit: 'days', min: 1, max: 1000, step: 5, show: 'about 225 days', fact: 1 },
  { q: 'In which year was Tenochtitlan, the Aztec capital, founded?', a: 1325, unit: '', min: 600, max: 1900, fact: 4 },
  { q: 'How many million years ago did the first trees grow?', a: 385, unit: 'million years ago', min: 10, max: 1000, step: 5, show: 'about 385 million years ago', fact: 5 },
  { q: 'How hot is the surface of the Sun, in °C?', a: 5500, unit: '°C', min: 100, max: 1000000, log: true, show: 'about 5,500 °C', fact: 14 },
];
