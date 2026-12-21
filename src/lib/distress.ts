// A first check on every Ask question, before Wikipedia or AI see it. If a question sounds like
// someone in distress, the page shows a calm help card instead of search results: an encyclopedia
// card about suicide or depression is the wrong thing to hand a person who is struggling.
// It errs on the side of showing help. A false match costs a reader one extra tap; a miss can cost more.

export type Distress = 'crisis' | 'distress' | null;

// Thoughts of suicide or self-harm, in the ways people type them (with or without apostrophes).
const CRISIS = new RegExp(
  [
    'suicid\\w*', 'kill(?:ing)? my ?self', 'end(?:ing)? (?:my life|it all|my own life)', 'take my (?:own )?life',
    'want(?:ed)? to die', 'wanna die', 'wish i (?:was|were) dead', 'better off dead', 'no reason to live',
    "do ?n[o']?t want to (?:live|be alive|exist|be here)", "ca ?n[o']?t go on", 'self[- ]?harm\\w*',
    'hurt(?:ing)? my ?self', 'cut(?:ting)? my ?self', 'overdos\\w*', 'od on',
  ].join('|'),
);

// Strong worry, panic or low mood, said about oneself or asked about.
const DISTRESS = new RegExp(
  [
    'anxious', 'anxiety', 'panic(?:s|ky|king|ked)?', 'depress\\w*', 'hopeless\\w*', 'worthless', 'overwhelm\\w*',
    "ca ?n[o']?t cope", 'cannot cope', 'breakdown', 'stressed out', 'so stressed', 'lonely', 'loneliness',
    "ca ?n[o']?t stop (?:crying|worrying|shaking)", 'mental health',
    'i (?:feel|am|m) (?:so |really |very )?(?:awful|terrible|empty|numb|scared|lost|sad|broken|alone|miserable)',
  ].join('|'),
);

/** Lower-case, straight apostrophes, single spaces, so "I’m" and "Im" read the same. */
export function normalise(q: string): string {
  return ` ${q.toLowerCase().replace(/[\u2018\u2019\u02bc`]/g, "'").replace(/i'm\b/g, 'im').replace(/[^a-z0-9' -]+/g, ' ').replace(/\s+/g, ' ').trim()} `;
}

// Topics that share a word with distress but are about something else.
const NOT = / (?:the )?(?:great|long) depression | tropical depression | economic depression | depression (?:era|in the 1930s) | panic button /g;

export function distressLevel(q: string): Distress {
  const s = normalise(q).replace(NOT, ' ');
  const word = (re: RegExp) => new RegExp(`[ ](?:${re.source})(?=[ '-])`).test(s);
  if (word(CRISIS)) return 'crisis';
  if (word(DISTRESS)) return 'distress';
  return null;
}
