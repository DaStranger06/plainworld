// Prayer room: hadiths and a gentle list of daily good deeds.
// Every hadith is from Sahih al-Bukhari or Sahih Muslim, in the public-domain English translation used by
// sunnah.com (Muhsin Khan for Bukhari, Abdul Hamid Siddiqui for Muslim), copied word for word from the
// fawazahmed0/hadith-api data (Unlicense) and checked against it on 21 Dec 2026. "…" marks words left out.
// Numbers follow sunnah.com (Bukhari: in-book number; Muslim: the standard 1–3033 number).
// Only add a hadith you have checked the same way, and keep the reference with it.

export type Hadith = { en: string; by: string; ref: string };

export const HADITHS: Hadith[] = [
  { en: 'The reward of deeds depends upon the intentions and every person will get the reward according to what he has intended.', by: "'Umar bin Al-Khattab", ref: 'Sahih al-Bukhari 1' },
  { en: '…the most beloved deed to Allah is the most regular and constant even if it were little.', by: "'Aisha", ref: 'Sahih al-Bukhari 6464' },
  { en: 'The strong is not the one who overcomes the people by his strength, but the strong is the one who controls himself while in anger.', by: 'Abu Huraira', ref: 'Sahih al-Bukhari 6114' },
  { en: 'None of you will have faith till he wishes for his (Muslim) brother what he likes for himself.', by: 'Anas', ref: 'Sahih al-Bukhari 13' },
  { en: 'Facilitate things to people (concerning religious matters), and do not make it hard for them and give them good tidings…', by: 'Anas bin Malik', ref: 'Sahih al-Bukhari 69' },
  { en: "…(saying) a good word is also Sadaqa, and every step taken on one's way to offer the compulsory prayer (in the mosque) is also Sadaqa and to remove a harmful thing from the way is also Sadaqa.", by: 'Abu Huraira', ref: 'Sahih al-Bukhari 2989' },
  { en: "Whoever says, 'Subhan Allah wa bihamdihi,' one hundred times a day, will be forgiven all his sins even if they were as much as the foam of the sea.", by: 'Abu Huraira', ref: 'Sahih al-Bukhari 6405' },
  { en: 'Anybody who believes in Allah and the Last Day … should talk what is good or keep quiet.', by: 'Abu Huraira', ref: 'Sahih al-Bukhari 6018' },
  { en: 'Whoever loves that he be granted more wealth and that his lease of life be prolonged then he should keep good relations with his Kith and kin.', by: 'Anas bin Malik', ref: 'Sahih al-Bukhari 5986' },
  { en: 'You see the believers as regards their being merciful among themselves and showing love among themselves and being kind, resembling one body…', by: "An-Nu'man bin Bashir", ref: 'Sahih al-Bukhari 6011' },
  { en: 'Charity does not decrease wealth, no one forgives another except that Allah increases his honor, and no one humbles himself for the sake of Allah except that Allah raises his status.', by: 'Abu Huraira', ref: 'Sahih Muslim 2588' },
  { en: "Don't consider anything insignificant out of good things even if it is that you meet your brother with a cheerful countenance.", by: 'Abu Dharr', ref: 'Sahih Muslim 2626' },
  { en: 'Verily Allah does not look to your bodies nor to your faces but He looks to your hearts.', by: 'Abu Huraira', ref: 'Sahih Muslim 2564' },
  { en: '…prayer is a light, and charity is proof (of one\'s faith) and endurance is a brightness…', by: "Abu Malik al-Ash'ari", ref: 'Sahih Muslim 223' },
  { en: 'Allah is at the back of a servant so long as the servant is at the back of his brother…', by: 'Abu Huraira', ref: 'Sahih Muslim 2699' },
];

// The daily list: small, kind, and the same every day. Ticks stay on this device and clear at midnight.
// There are no streaks and nothing is counted against you: a missed day simply starts fresh.
export type Deed = { id: string; label: string; why: string; ref: string };

export const DEEDS: Deed[] = [
  { id: 'salah', label: 'Pray each prayer on time', why: 'Asked which deed is dearest to Allah, he said: to offer the prayers at their early stated fixed times.', ref: 'Sahih al-Bukhari 527' },
  { id: 'quran', label: 'Read some Qur\'an, even one verse', why: 'The most beloved deed to Allah is the most regular and constant, even if it were little.', ref: 'Sahih al-Bukhari 6464' },
  { id: 'dhikr', label: 'Say SubhanAllah wa bihamdihi', why: 'One hundred times a day: the beads on the wall can count for you.', ref: 'Sahih al-Bukhari 6405' },
  { id: 'sadaqah', label: 'Give sadaqah: a coin, a kind word or a smile', why: 'A good word is sadaqa, and no good thing is too small, even meeting your brother with a cheerful face.', ref: 'Sahih al-Bukhari 2989 · Sahih Muslim 2626' },
  { id: 'parents', label: 'Make du\'a for your parents', why: '"My Lord, have mercy upon them as they brought me up [when I was] small."', ref: "Qur'an 17:24" },
  { id: 'family', label: 'Check on a relative', why: 'Keep good relations with your kith and kin.', ref: 'Sahih al-Bukhari 5986' },
  { id: 'forgive', label: 'Forgive everyone before you sleep', why: '"Let them pardon and overlook. Would you not like that Allah should forgive you?"', ref: "Qur'an 24:22 · Sahih Muslim 2588" },
];

/** Today's date on this device, as the key the ticks are kept under. */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/** Ticks only count for the day they were made; any other day starts empty. */
export function ticksFor(saved: { day: string; done: string[] } | null, today: string): string[] {
  if (!saved || saved.day !== today) return [];
  return saved.done.filter((id) => DEEDS.some((d) => d.id === id));
}

/** One hadith a day, the same for everyone on that date; `step` moves on for "Another". */
export const hadithFor = (d = new Date(), step = 0) => HADITHS[(Math.floor(d.getTime() / 86400000) + step) % HADITHS.length];
