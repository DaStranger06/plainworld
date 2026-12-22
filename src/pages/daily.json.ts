// Every strange fact, and the Ballpark numbers that suit the front page's ruler. Fetched only when someone plays on.
import { FACTS } from '../data/daily';
import { BALLPARK } from '../data/games/ballpark';

// Numbers that Guess first already asks about in other words.
const twice = /Venus|sunlight|surface of the Sun|bacteria live in and on|Eiffel|UMP-DLA/i;
export const GET = () => new Response(JSON.stringify({
  facts: FACTS,
  numbers: BALLPARK.filter((b) => b.a >= 10 && b.a <= 1e13 && b.q.length < 95 && !twice.test(b.q)).map(({ q, a, unit, why, url }) => ({ q, a, unit, why, url })),
}), { headers: { 'content-type': 'application/json' } });
