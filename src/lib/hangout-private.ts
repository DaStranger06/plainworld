// Private rooms at Night Owl. The address is 16 random bytes, so it cannot be guessed; it sits after the
// # in the link, which browsers never send to the site's host or to other sites.
const SHAPE = /^[A-Za-z0-9_-]{22}$/;
export const newKey = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const keyFrom = (hash: string) => { const k = new URLSearchParams(hash.replace(/^#/, '')).get('r') || ''; return SHAPE.test(k) ? k : ''; };
export const linkTo = (key: string, page: string) => `${page.split(/[?#]/)[0]}#r=${key}`;

const A = ['Velvet', 'Copper', 'Midnight', 'Rainy', 'Amber', 'Quiet', 'Paper', 'Silver', 'Crooked', 'Lucky', 'Hidden', 'Slow'];
const B = ['Booth', 'Corner', 'Stairwell', 'Cellar', 'Balcony', 'Alcove', 'Attic', 'Landing'];
/** A name both friends see, worked out from the key, so it is easy to say "meet me in the Copper Attic". */
export const roomName = (key: string) => {
  let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return `The ${A[h % A.length]} ${B[Math.floor(h / A.length) % B.length]}`;
};
