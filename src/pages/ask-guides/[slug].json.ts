// One guide as plain text, so the Ask service can answer from it.
import { getBasics, type Basic } from '../../lib/content';

export async function getStaticPaths() {
  return (await getBasics()).map((g) => ({ params: { slug: g.id }, props: { g } }));
}

const plain = (md: string) => md
  .replace(/<[^>]+>/g, ' ')
  .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/^\|?[\s:|-]+\|\s*$/gm, '')
  .replace(/\*\*|__/g, '')
  .replace(/[ \t]+/g, ' ')
  .replace(/\n\s*\n\s*/g, '\n')
  .trim();

export function GET({ props }: { props: { g: Basic } }) {
  const { g } = props;
  const text = [...(g.data.gist ?? []), g.data.safetyNote ?? '', plain(g.body ?? '')].filter(Boolean).join('\n');
  return new Response(JSON.stringify({ id: g.id, t: g.data.title, text }), { headers: { 'Content-Type': 'application/json' } });
}
