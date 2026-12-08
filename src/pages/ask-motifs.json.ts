// Pre-rendered illustrations and keyword map for the Ask page, fetched only when someone asks a question.
import { MOTIFS, illustrationSvg } from '../lib/illustrations';
import { ASK_KEYWORDS } from '../lib/ask-keywords';

const CATS = ['research', 'curious', 'technology', 'science', 'health', 'climate', 'culture', 'tech-and-coding', 'money', 'home-and-practical', 'science-and-nature', 'life-and-work'];

export function GET() {
  const svgs: Record<string, string> = {};
  Object.keys(MOTIFS).forEach((m, i) => {
    svgs[m] = illustrationSvg({ motif: m, category: CATS[i % CATS.length], seed: m, title: '' });
  });
  const keywords = ASK_KEYWORDS.filter(([m]) => MOTIFS[m]);
  return new Response(JSON.stringify({ svgs, keywords }), { headers: { 'Content-Type': 'application/json' } });
}
