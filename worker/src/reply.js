// Turns the model's labelled text into the parts the Ask page shows. No network, so it is unit tested
// (tests/ask.test.ts). Anything unexpected falls back to showing the text as a plain answer.

// First step's reply: which Sekai guide covers the question, and which Wikipedia articles would.
export function parsePlan(text, ids) {
  const guide = (text.match(/^\W*GUIDE\W*:\s*\W*([a-z0-9-]+)/im) || [])[1] || '';
  const wiki = (text.match(/^\W*WIKI\W*:\s*(.+)$/im) || [])[1] || '';
  return {
    guide: ids.includes(guide.toLowerCase()) ? guide.toLowerCase() : null,
    titles: wiki.split(/[;|]/).map((t) => t.replace(/^[\s"'[\]*]+|[\s"'[\]*.]+$/g, '')).filter((t) => t && !/^none$/i.test(t)).slice(0, 2),
  };
}

const LABEL = /^[ \t*#]*(ANSWER|MORE|QUESTION|REPLY|NOTES)[ \t*]*:[ \t*]*/gim;
const none = (s) => !s || /^\W*(none|n\/a)\W*$/i.test(s);

export function parseReply(text, noteCount) {
  const parts = {};
  const marks = [...text.matchAll(LABEL)];
  marks.forEach((m, i) => {
    const key = m[1].toUpperCase();
    if (!(key in parts)) parts[key] = text.slice(m.index + m[0].length, marks[i + 1]?.index ?? text.length).trim();
  });
  if (!parts.ANSWER) return { short: text.replace(LABEL, '').trim(), more: '', recall: null, used: [] };
  const used = none(parts.NOTES) ? [] : [...new Set((parts.NOTES.match(/\d+/g) || []).map(Number))].filter((n) => n >= 1 && n <= noteCount);
  return {
    short: parts.ANSWER,
    more: none(parts.MORE) ? '' : parts.MORE,
    // A yes or no question tests nothing, so it is left out.
    recall: none(parts.QUESTION) || none(parts.REPLY) || /^(yes|no)\b/i.test(parts.REPLY) ? null : { q: parts.QUESTION, a: parts.REPLY },
    used,
  };
}

// Notes the answer clearly came from, for when the model forgets to list them: most of the answer's longer
// words appear in the note.
export function matchNotes(answer, texts) {
  const words = (t) => new Set(t.toLowerCase().match(/\p{L}{5,}/gu) || []);
  const said = [...words(answer)];
  if (said.length < 5) return [];
  return texts.flatMap((t, i) => { const has = words(t); return said.filter((w) => has.has(w)).length / said.length >= 0.7 ? [i + 1] : []; });
}
