// Recall cards for "Due back" and "Today's three", built from content that already exists:
// a guide's gist (or "In this guide" points) and its "Check yourself" questions, and an explainer's "In short".
// Fetched only by pages that quiz you (src/lib/learn.ts cards()).
import { getBasics, getNewsOnly } from '../lib/content';
import type { Card } from '../lib/learn';

export async function GET() {
  const out: Card[] = [];
  for (const g of await getBasics()) {
    const u = `/basics/${g.id}/`; const d = g.data;
    out.push({ id: `${u}#gist`, u, t: d.title, c: d.category, p: 'Without looking: what are the key points of this guide?', a: d.gist?.length ? d.gist : d.youWillLearn.slice(0, 3) });
    (d.recall ?? []).forEach((r, i) => out.push({ id: `${u}#r${i}`, u, t: d.title, c: d.category, p: r.q, a: [r.a] }));
    (d.quiz ?? []).forEach((q, i) => out.push({ id: `${u}#q${i}`, u, t: d.title, c: d.category, p: q.q, a: [q.options[q.answer]], w: q.why, o: q.options, k: q.answer }));
  }
  for (const n of await getNewsOnly()) {
    const u = `/news/${n.id}/`;
    out.push({ id: `${u}#gist`, u, t: n.data.title, c: 'news', p: 'In a sentence or two: what happened in this story, and why does it matter?', a: n.data.takeaways.slice(0, 2) });
  }
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
}
