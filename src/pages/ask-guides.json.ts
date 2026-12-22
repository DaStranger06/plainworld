// Short list of guides, so the Ask service (worker/src/index.js) can pick one that covers a question.
import { getBasics } from '../lib/content';

export async function GET() {
  const out = (await getBasics()).map((g) => ({ id: g.id, t: g.data.title }));
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
}
