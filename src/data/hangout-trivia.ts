// Bar trivia on the Hangout chalkboard. The whole room sees the same question: it changes every
// three minutes, picked from the clock, so no server is needed. Each answer comes with one line
// that explains it. Answers are 0-based.
export type Trivia = { q: string; o: [string, string, string]; a: 0 | 1 | 2; why: string };

export const TRIVIA: Trivia[] = [
  { q: 'Which city is usually called the birthplace of jazz?', o: ['Chicago', 'New Orleans', 'Memphis'], a: 1, why: 'Jazz grew out of brass bands, blues and ragtime in New Orleans around 1900.' },
  { q: 'What instrument did Louis Armstrong make famous?', o: ['Trumpet', 'Saxophone', 'Clarinet'], a: 0, why: 'He played cornet and then trumpet, and his 1920s Hot Five records changed jazz soloing.' },
  { q: 'In jazz, what is "scat"?', o: ['A fast drum solo', 'Singing nonsense syllables', 'A slow dance'], a: 1, why: 'Scat singers improvise with sounds like "doo-bee-doo" instead of words, as Ella Fitzgerald did.' },
  { q: 'Bossa nova comes from which country?', o: ['Cuba', 'Portugal', 'Brazil'], a: 2, why: 'It began in Rio de Janeiro in the late 1950s, mixing samba rhythm with jazz harmony.' },
  { q: 'How many keys does a standard piano have?', o: ['76', '88', '96'], a: 1, why: '52 white keys and 36 black keys, spanning just over seven octaves.' },
  { q: 'Coffee beans are the seeds of a…', o: ['Berry', 'Nut', 'Bean pod'], a: 0, why: 'They grow inside a red fruit called a coffee cherry, usually two seeds per fruit.' },
  { q: 'Which has more caffeine per cup, usually?', o: ['Espresso shot', 'Mug of filter coffee', 'Cup of green tea'], a: 1, why: 'A shot is stronger per sip, but a full mug of filter coffee holds more caffeine in total.' },
  { q: 'Roughly how long does caffeine take to halve in your body?', o: ['30 minutes', '5 hours', '2 days'], a: 1, why: 'Its half-life in adults is about 3 to 7 hours, which is why late coffee can hurt sleep.' },
  { q: 'What gives neon signs their red-orange glow?', o: ['Neon gas', 'Painted glass', 'Mercury vapour'], a: 0, why: 'Electricity excites neon atoms, which give off red-orange light. Other colours use other gases or coatings.' },
  { q: 'Why does rain sound louder at night?', o: ['Raindrops are bigger', 'Less background noise', 'Cold air is denser'], a: 1, why: 'Traffic and voices drop at night, so the same rain stands out. Calmer night air also carries sound further.' },
  { q: 'Cats purr at roughly what frequency?', o: ['25 to 150 hertz', '1,000 hertz', '10,000 hertz'], a: 0, why: 'A low rumble of about 25 to 150 vibrations a second, made by the muscles of the voice box.' },
  { q: 'Which planet has the shortest day?', o: ['Earth', 'Jupiter', 'Mars'], a: 1, why: 'Jupiter spins once in under 10 hours.' },
  { q: 'What is the largest organ of the human body?', o: ['Liver', 'Skin', 'Lungs'], a: 1, why: 'Skin covers about 2 square metres in an adult and weighs several kilograms.' },
  { q: 'Light from the Sun takes about how long to reach Earth?', o: ['8 seconds', '8 minutes', '8 hours'], a: 1, why: 'About 8 minutes 20 seconds across roughly 150 million kilometres.' },
  { q: 'Which ocean is the largest?', o: ['Atlantic', 'Indian', 'Pacific'], a: 2, why: 'The Pacific covers about a third of Earth’s surface, more than all land put together.' },
  { q: 'What does a "blue note" do in blues and jazz?', o: ['Plays very quietly', 'Bends a note slightly flat', 'Repeats the melody'], a: 1, why: 'Players lower the 3rd, 5th or 7th note of the scale a little, which gives blues its ache.' },
  { q: 'How many bars are in a standard blues chorus?', o: ['8', '12', '16'], a: 1, why: 'The 12-bar blues repeats a fixed chord pattern, and countless songs are built on it.' },
  { q: 'Which is a jazz trio’s usual line-up?', o: ['Piano, bass, drums', 'Guitar, violin, flute', 'Two trumpets, tuba'], a: 0, why: 'Piano trios like Bill Evans’s made this the classic small group.' },
  { q: 'What does "tempo" mean in music?', o: ['Loudness', 'Speed', 'Pitch'], a: 1, why: 'Tempo is the speed of the beat, often counted in beats per minute.' },
  { q: 'Which metal is liquid at room temperature?', o: ['Mercury', 'Tin', 'Aluminium'], a: 0, why: 'Mercury melts at about −39 °C, so it stays liquid in an ordinary room.' },
  { q: 'What do bees make honey from?', o: ['Pollen', 'Nectar', 'Tree sap'], a: 1, why: 'They collect flower nectar and evaporate most of its water in the hive.' },
  { q: 'Which country drinks the most coffee per person?', o: ['Finland', 'Italy', 'United States'], a: 0, why: 'Finland tops most rankings, at around 10 to 12 kilograms of coffee per person a year.' },
  { q: 'Your heart beats about how many times a day?', o: ['10,000', '100,000', '1,000,000'], a: 1, why: 'At around 70 beats a minute, that comes to roughly 100,000 beats a day.' },
  { q: 'What is the hardest natural material?', o: ['Diamond', 'Granite', 'Quartz'], a: 0, why: 'Diamond is carbon locked in a strong crystal lattice. It tops the Mohs scale at 10.' },
  { q: 'Which gas do plants take in to make food?', o: ['Oxygen', 'Carbon dioxide', 'Nitrogen'], a: 1, why: 'Photosynthesis turns carbon dioxide and water into sugar using light, and releases oxygen.' },
  { q: 'What is the capital of Canada?', o: ['Toronto', 'Ottawa', 'Vancouver'], a: 1, why: 'Ottawa was chosen in 1857, partly as a compromise between English and French Canada.' },
  { q: 'A 78 record spins how many times a minute?', o: ['33', '45', '78'], a: 2, why: 'Shellac 78s were the standard until the 1950s, and the songs on this jukebox’s 1920s station came on them.' },
  { q: 'Which sense is most closely linked to memory?', o: ['Smell', 'Sight', 'Touch'], a: 0, why: 'Smell signals reach the brain’s memory and emotion areas very directly, which is why a scent can bring back a moment.' },
  { q: 'What does a barista "tamp"?', o: ['Milk foam', 'Ground coffee', 'Sugar'], a: 1, why: 'Tamping presses the grounds flat so water flows through evenly when the espresso is pulled.' },
  { q: 'Why does milk froth for a latte?', o: ['Proteins trap air bubbles', 'Sugar caramelises', 'Fat evaporates'], a: 0, why: 'Steam heats the milk and pushes in air, and milk proteins hold the tiny bubbles in place.' },
  { q: 'Which is the longest river in the world (by most measures)?', o: ['Amazon', 'Nile', 'Yangtze'], a: 1, why: 'The Nile is usually listed at about 6,650 km, although some studies put the Amazon slightly longer.' },
  { q: 'Who composed the piano nocturnes playing on "Late piano"?', o: ['Chopin', 'Bach', 'Mozart'], a: 0, why: 'Frédéric Chopin wrote 21 nocturnes, dreamy night pieces for solo piano.' },
  { q: 'How much of the human body is water, roughly?', o: ['A third', 'Over half', 'Nine tenths'], a: 1, why: 'Around 50 to 60 percent in adults, more in babies.' },
  { q: 'What makes thunder?', o: ['Clouds bumping', 'Air heated by lightning expands', 'Rain hitting the ground'], a: 1, why: 'Lightning heats air to around 30,000 °C in an instant. The air bursts outwards and makes the boom.' },
  { q: 'You see lightning, then count 9 seconds to the thunder. How far away was it?', o: ['About 300 m', 'About 3 km', 'About 30 km'], a: 1, why: 'Sound travels about 1 km every 3 seconds, so 9 seconds is about 3 km.' },
  { q: 'Which part of the brain is linked most to balance?', o: ['Cerebellum', 'Frontal lobe', 'Hippocampus'], a: 0, why: 'The cerebellum at the back of the brain fine-tunes movement and balance.' },
  { q: 'Which instrument has strings, but counts as percussion?', o: ['Harp', 'Piano', 'Cello'], a: 1, why: 'A piano makes sound by hammers striking its strings, so it is often grouped with percussion.' },
  { q: 'Which language has the most native speakers?', o: ['English', 'Spanish', 'Mandarin Chinese'], a: 2, why: 'Mandarin has over 900 million native speakers. English has more learners in total.' },
  { q: 'What does "a cappella" mean?', o: ['Very fast', 'Voices only, no instruments', 'With a full orchestra'], a: 1, why: 'It is Italian for "in the manner of the chapel", where choirs often sang without instruments.' },
  { q: 'How many hours of sleep do most adults need?', o: ['4 to 5', '7 to 9', '10 to 12'], a: 1, why: 'Health bodies recommend 7 to 9 hours for adults. Regular sleep times help as much as the total.' },
];

/** The room's current question: the same for everyone at the same moment. */
export const triviaAt = (nowMs: number) => {
  const slot = Math.floor(nowMs / 180000);
  // A fixed shuffle so neighbouring slots don't walk through the list in order.
  const i = (slot * 17) % TRIVIA.length;
  return { i, slot, ends: (slot + 1) * 180000 };
};
