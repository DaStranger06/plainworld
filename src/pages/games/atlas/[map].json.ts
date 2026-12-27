// One map of the Atlas game. Fetched when a reader opens that map.
import maps from '../../../data/games/atlas.json';
export const getStaticPaths = () => Object.keys(maps).map((map) => ({ params: { map } }));
export const GET = ({ params }: { params: { map: string } }) => new Response(JSON.stringify((maps as Record<string, unknown>)[params.map]), { headers: { 'content-type': 'application/json' } });
