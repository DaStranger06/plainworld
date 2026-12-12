// Pictures for the Flicker game: every motif in the illustration kit, each in a subject's colours.
import { MOTIFS, illustrationSvg } from '../../lib/illustrations';
import { PALETTE } from '../../site.config';

export function GET() {
  const cats = Object.keys(PALETTE);
  // Story-specific news motifs with text or tiny parts are left out: changes in them are too small to be fair.
  const skip = new Set(['teen-phone', 'music-ai-bin', 'royalty-cut', 'phone-blocked']);
  const scenes = Object.keys(MOTIFS).filter((m) => !skip.has(m)).map((m, i) => ({ id: m, svg: illustrationSvg({ motif: m, category: cats[(i * 7) % cats.length] }) }));
  return new Response(JSON.stringify(scenes), { headers: { 'content-type': 'application/json' } });
}
