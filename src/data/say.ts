// Ready-made lines for Night Owl: visitors pick one and nobody types. The number sent to the room is the
// line's place in this list, so add new lines at the END and set SAY in worker/src/hangout.js to match.
export type SayGroup = 'hello' | 'night' | 'music' | 'pick' | 'kind' | 'bye';
export const GROUPS: { id: SayGroup; name: string }[] = [
  { id: 'hello', name: 'Hello' }, { id: 'night', name: 'Tonight' }, { id: 'music', name: 'Music' },
  { id: 'pick', name: 'Pick one' }, { id: 'kind', name: 'Kind' }, { id: 'bye', name: 'Bye' },
];
type Line = { id: string; g: SayGroup; t: string; a?: string[] }; // a: answers that suit it
export const SAY: Line[] = [
  { id: 'hi', g: 'hello', t: 'Evening, everyone.', a: ['hi', 'day', 'join'] },
  { id: 'first', g: 'hello', t: 'First time here.', a: ['glad', 'coffee', 'playq'] },
  { id: 'back', g: 'hello', t: 'Back again.', a: ['glad', 'day', 'coffee'] },
  { id: 'join', g: 'hello', t: 'Come and sit with me.', a: ['yes', 'later', 'thanks'] },
  { id: 'day', g: 'hello', t: 'How was your day?', a: ['good', 'long', 'both'] },
  { id: 'good', g: 'hello', t: 'Good, thanks.', a: ['smile', 'coffee', 'same'] },
  { id: 'long', g: 'hello', t: 'Long day.', a: ['same', 'coffee', 'time'] },
  { id: 'both', g: 'hello', t: 'A bit of both.', a: ['same', 'time', 'coffee'] },
  { id: 'sleepq', g: 'night', t: 'Still awake?', a: ['late', 'rain', 'rest'] },
  { id: 'late', g: 'night', t: 'Working late.', a: ['luck', 'coffee', 'same'] },
  { id: 'study', g: 'night', t: 'Studying.', a: ['luck', 'coffee', 'same'] },
  { id: 'rest', g: 'night', t: 'Resting my head.', a: ['time', 'same', 'quiet'] },
  { id: 'rain', g: 'night', t: 'Listening to the rain.', a: ['same', 'quiet', 'smile'] },
  { id: 'todo', g: 'night', t: 'Hiding from my to-do list.', a: ['same', 'smile', 'luck'] },
  { id: 'topicq', g: 'night', t: 'Read tonight’s topic yet?', a: ['yes', 'later', 'no'] },
  { id: 'song', g: 'music', t: 'I love this one.', a: ['same', 'yours', 'slow'] },
  { id: 'slow', g: 'music', t: 'Something slower?', a: ['yes', 'no', 'yours'] },
  { id: 'lively', g: 'music', t: 'Something livelier?', a: ['yes', 'no', 'yours'] },
  { id: 'yours', g: 'music', t: 'You pick the next song.', a: ['yes', 'later', 'thanks'] },
  { id: 'playq', g: 'music', t: 'Shall we play together?', a: ['yes', 'later', 'song'] },
  { id: 'nice', g: 'music', t: 'Lovely playing.', a: ['thanks', 'smile', 'playq'] },
  { id: 'teaq', g: 'pick', t: 'Tea or coffee?', a: ['tea', 'cof', 'both'] },
  { id: 'tea', g: 'pick', t: 'Tea.', a: ['same', 'cof', 'seaq'] },
  { id: 'cof', g: 'pick', t: 'Coffee.', a: ['same', 'tea', 'seaq'] },
  { id: 'seaq', g: 'pick', t: 'Sea or mountains?', a: ['sea', 'mount', 'both'] },
  { id: 'sea', g: 'pick', t: 'Sea.', a: ['same', 'mount', 'owlq'] },
  { id: 'mount', g: 'pick', t: 'Mountains.', a: ['same', 'sea', 'owlq'] },
  { id: 'owlq', g: 'pick', t: 'Early bird or night owl?', a: ['bird', 'owl', 'both'] },
  { id: 'bird', g: 'pick', t: 'Early bird.', a: ['same', 'owl', 'smile'] },
  { id: 'owl', g: 'pick', t: 'Night owl.', a: ['same', 'bird', 'teaq'] },
  { id: 'yes', g: 'kind', t: 'Yes.', a: ['smile', 'thanks'] },
  { id: 'no', g: 'kind', t: 'No, thank you.', a: ['fine', 'later'] },
  { id: 'later', g: 'kind', t: 'Maybe later.', a: ['fine', 'time'] },
  { id: 'fine', g: 'kind', t: 'That’s fine.', a: ['thanks', 'smile'] },
  { id: 'same', g: 'kind', t: 'Same here.', a: ['smile', 'coffee'] },
  { id: 'thanks', g: 'kind', t: 'Thank you.', a: ['glad', 'smile'] },
  { id: 'glad', g: 'kind', t: 'Glad you’re here.', a: ['thanks', 'same'] },
  { id: 'coffee', g: 'kind', t: 'Coffee’s on me.', a: ['thanks', 'later'] },
  { id: 'time', g: 'kind', t: 'Take your time.', a: ['thanks', 'same'] },
  { id: 'quiet', g: 'kind', t: 'We can just sit quietly.', a: ['yes', 'thanks'] },
  { id: 'smile', g: 'kind', t: 'That made me smile.', a: ['same', 'thanks'] },
  { id: 'luck', g: 'kind', t: 'Good luck with it.', a: ['thanks', 'smile'] },
  { id: 'home', g: 'bye', t: 'Heading home.', a: ['sleep', 'again', 'wet'] },
  { id: 'sleep', g: 'bye', t: 'Sleep well.', a: ['thanks', 'you2', 'again'] },
  { id: 'you2', g: 'bye', t: 'You too.', a: ['again'] },
  { id: 'again', g: 'bye', t: 'See you another night.', a: ['you2', 'sleep'] },
  { id: 'wet', g: 'bye', t: 'Mind the rain.', a: ['thanks', 'you2'] },
];
export const answersTo = (n: number) => (SAY[n]?.a ?? []).map((id) => SAY.findIndex((l) => l.id === id)).filter((i) => i >= 0);

/** Shared animations in private booths. The order matches SHOWS in worker/src/hangout.js. */
export const SHOWS = [
  { id: 'planes', name: 'Paper planes', secs: 9 },
  { id: 'confetti', name: 'Confetti', secs: 10 },
  { id: 'bubbles', name: 'Bubbles to pop', secs: 15 },
  { id: 'snow', name: 'Indoor snow', secs: 15 },
  { id: 'fireworks', name: 'Fireworks outside', secs: 12 },
  { id: 'sea', name: 'Under the sea', secs: 17 },
] as const;
