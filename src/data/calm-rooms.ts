// The rooms on /calm/. "Play this room" sets these sounds; tapping things in a room does the rest.
export type Room = { id: string; name: string; mix: Record<string, number>; record?: string; variants?: Record<string, string>; quran?: boolean };

export const ROOMS: Room[] = [
  { id: 'cozy', name: 'Cozy room', mix: { rain: 0.6, fire: 0.5, lofi: 0.45 }, record: 'lofi', variants: { rain: 'window', fire: 'stove' } },
  { id: 'study', name: 'Study', mix: { rain: 0.45, lofi: 0.4 }, record: 'chillhop', variants: { rain: 'light' } },
  { id: 'calm', name: 'Calm', mix: { waves: 0.6, birds: 0.35, wind: 0.3, lofi: 0.35 }, record: 'strings', variants: { waves: 'gentle', birds: 'morning', wind: 'chimes' } },
  { id: 'sleep', name: 'Sleep', mix: { rain: 0.35, purr: 0.4, night: 0.2, lofi: 0.3 }, record: 'lullaby', variants: { rain: 'light', purr: 'soft', night: 'crickets' } },
  { id: 'unwind', name: 'Unwind', mix: { fire: 0.55, rain: 0.5, purr: 0.35, lofi: 0.4 }, record: 'rainy', variants: { fire: 'stove', rain: 'window', purr: 'real' } },
  { id: 'peace', name: 'Peace', mix: { stream: 0.55, wind: 0.3, birds: 0.3, lofi: 0.3 }, record: 'piano', variants: { stream: 'drops', wind: 'chimes', birds: 'garden' } },
  { id: 'prayer', name: 'Prayer room', mix: { rain: 0.2 }, variants: { rain: 'light' }, quran: true },
  { id: 'train', name: 'Night train', mix: { train: 0.6, rain: 0.35, lofi: 0.35 }, record: 'piano', variants: { rain: 'window' } },
];

// Qur'an recitation streams from the Islamic Network's free Qur'an audio CDN (alquran.cloud), which
// allows streaming for personal and educational use. Recitations remain the copyright of the reciters.
export const RECITERS = [
  { id: 'ar.alafasy', name: 'Mishary Alafasy' },
  { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary' },
  { id: 'ar.minshawi', name: 'Mohamed Siddiq al-Minshawi' },
  { id: 'ar.abdulbasitmurattal', name: 'Abdul Basit (Murattal)' },
  { id: 'ar.muhammadayyoub', name: 'Muhammad Ayyoub' },
];
export const SURAHS = [
  { n: 1, name: 'Al-Fatihah' }, { n: 18, name: 'Al-Kahf' }, { n: 19, name: 'Maryam' }, { n: 36, name: 'Ya-Sin' },
  { n: 55, name: 'Ar-Rahman' }, { n: 56, name: "Al-Waqi'ah" }, { n: 67, name: 'Al-Mulk' }, { n: 73, name: 'Al-Muzzammil' },
  { n: 93, name: 'Ad-Duha' }, { n: 94, name: 'Ash-Sharh' }, { n: 112, name: 'Al-Ikhlas' }, { n: 113, name: 'Al-Falaq' }, { n: 114, name: 'An-Nas' },
];
export const quranUrl = (reciter: string, surah: number) => `https://cdn.islamic.network/quran/audio-surah/128/${reciter}/${surah}.mp3`;
