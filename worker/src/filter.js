// What the Night Owl chat lets through. Runs on the server, so nobody can switch it off.
// It is a first net, not a moderator: people can still mute and report (hangout.js).
// The word lists are ROT13, so this public file does not spell them out.
const rot = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 84) % 26) + 97));
const words = (s) => new Set(rot(s).split(' '));
// Slurs, sexual words and orders to self-harm: the message is not sent.
const BLOCK = words('avttre avttn avttnf snttbg snt sntf xvxr puvax fcvp cnxv cnxvf jrgonpx tbbx genaal ergneq ergneqf ergneqrq pbba gbjryurnq enturnq qlxr oybjwbo unaqwbo qvyqb cbea cbeab ahqrf ahqr ubeal phzfubg phz encr encrq encvfg crqb cnrqb crqbcuvyr cnrqbcuvyr frkg frkgvat qvpxcvp obbof gvgf uragnv vaprfg orfgvnyvgl xlf xvyylbhefrys');
const PHRASES = rot('xvyy lbhefrys|xvyy hefrys|xvyy lbhe frys|unat lbhefrys|unat hefrys|phg lbhefrys|fyvg lbhe|tb qvr|lbh fubhyq qvr|ubcr lbh qvr|qrfreir gb qvr|raq lbhe yvsr|abobql jbhyq zvff lbh|ab bar jbhyq zvff lbh|v jvyy xvyy lbh|vyy xvyy lbh|vz tbvat gb xvyy lbh|v jvyy svaq lbh|vyy svaq lbh|fraq ahqrf|fraq cvpf|ubj byq ner lbh|jungf lbhe nqqerff|jurer qb lbh yvir|jungf lbhe ahzore|unir frk|jnaan shpx|jnag gb shpx|fhpx zl|urvy uvgyre|tnf gur').split('|');
// Swearing: sent, with the middle starred out.
const MASK = words('shpx shpxre shpxref shpxvat shpxrq zbgureshpxre phag phagf fuvg fuvggl ohyyfuvg ovgpu ovgpurf onfgneq jnaxre jnaxref gjng cevpx qvpx qvpxurnq pbpx chffl nffubyr nefrubyr fyhg fyhgf juber juberf');

export const MAX = 140;
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i', '|': 'i', '+': 't' };
/** Lower case, no accents or look-alike digits, letters only. */
const plain = (w) => w.toLowerCase().replace(/^[^\p{L}\d@$]+|[^\p{L}\d@$]+$/gu, '').normalize('NFKD').replace(/[\u0300-\u036f'’*]/g, '').replace(/[013457@$!|+]/g, (c) => LEET[c]).replace(/[^a-z]/g, '');
const forms = (w) => { const p = plain(w); return [p, p.replace(/(.)\1+/g, '$1'), p.replace(/(.)\1{2,}/g, '$1$1')]; };
const hit = (set, w) => forms(w).some((f) => set.has(f));

/** { text } to send, or { why }: 'empty', 'link', 'contact' or 'word'. */
export function check(raw) {
  if (typeof raw !== 'string') return { why: 'empty' };
  // Control characters, invisible marks, text-direction tricks and stacked accents are dropped.
  const text = raw.normalize('NFC').replace(/\p{Cf}/gu, (c) => (/[\u200c\u200d]/.test(c) ? c : '')).replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, ' ').replace(/\p{M}{3,}/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX).replace(/[\ud800-\udbff]$/, '');
  if (!text) return { why: 'empty' };
  if (/@[\w.-]+\.\w|\S+\s?(@|\(at\))\s?\S+\s?(\.|\(dot\))\s?\w/i.test(text) || (text.match(/\d/g) || []).length >= 7 && /\d[\d\s().+-]{6,}\d/.test(text)) return { why: 'contact' };
  if (/https?:|www\.|\b[a-z0-9-]{2,}\s?(\.|\(dot\)|\sdot\s)\s?(com|net|org|io|gg|me|co|uk|xyz|ru|link|app|tv|info|ly|be|cc|site|online|shop|dev)\b(?!\w)/i.test(text)) return { why: 'link' };
  const parts = text.split(' ');
  if (parts.some((w) => hit(BLOCK, w))) return { why: 'word' };
  // Letters spaced or dotted out: "s l u r".
  let run = ''; for (const w of [...text.split(/[\s._-]+/), '--']) { if (plain(w).length === 1) run += w; else { if (run.length > 2 && (hit(BLOCK, run) || hit(MASK, run))) return { why: 'word' }; run = ''; } }
  const flat = ` ${parts.map(plain).filter(Boolean).join(' ')} `;
  if (PHRASES.some((p) => flat.includes(` ${p} `) || (p.endsWith('your') && flat.includes(` ${p}`)))) return { why: 'word' };
  return { text: parts.map((w) => (hit(MASK, w) ? w[0] + '*'.repeat(Math.max(1, w.length - 1)) : w)).join(' ') };
}
