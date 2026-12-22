// Every question the Arcade page can ask. Fetched only once someone has answered one there.
import { pools } from '../../lib/games/pools';
export const GET = () => new Response(JSON.stringify(pools()), { headers: { 'content-type': 'application/json' } });
