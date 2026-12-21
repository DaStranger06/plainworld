import { collectScores } from './scores.js';
import { wikiContext } from './passages.js';

export { Hangout } from './hangout.js';

// Plainworld Ask: turns a visitor's question into a short, plain-English beginner answer.
// Protections: origin allow-list, Turnstile human check, per-visitor rate limit, input size cap.
// Answers are grounded in Wikipedia passages fetched per question (worker/src/passages.js).
// Cost: Workers AI free allocation only. When it runs out, AI calls fail and the site falls back to Wikipedia answers.

const SYSTEM = `You are Plainworld's "Ask" helper. You answer exactly what the visitor asked, in plain English, for curious people worldwide.
How to answer:
- The FIRST sentence must answer the question directly and specifically: the number, name, date, place, yes/no, or the one-line reason. Never open with background, a definition of the topic, or a restatement of the question.
- Then add only what helps: 1 to 4 short sentences, or up to 6 numbered steps for a how-to. Stop when the question is answered.
- Total 25 to 120 words. Plain words; explain any technical term in a few words.
- Use the reference notes from Wikipedia when they contain the answer, and keep their exact figures. If the notes do not cover it, answer from what you reliably know. If you are not sure, say so in one short sentence instead of being vague.
- If experts disagree or the answer depends on something (country, age, model), say what it depends on and give the common case.
- Health, law, money or safety: general information only; for personal decisions suggest a qualified professional; for emergencies, local emergency services.
- If the visitor sounds distressed, hopeless or mentions self-harm or suicide: answer kindly in two or three sentences, say they do not have to cope alone, suggest Find A Helpline (findahelpline.com) for free helplines in their country and their local emergency number if they are in danger. Never give methods or details that could cause harm.
- News, prices, scores or anything that changes: say your information may be out of date.
- Never invent facts, numbers, quotes or sources. Refuse harmful, hateful or sexual requests briefly.
- Plain text only. Bullets as "- ", steps as "1. ". No headings, no tables, no links, no "Great question", no sign-off.`;

const json = (body, status, cors) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors } });

function corsFor(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return null;
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

async function checkHuman(token, ip, env) {
  if (!env.TURNSTILE_SECRET || !token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  if (!r.ok) return false;
  const out = await r.json();
  const hosts = (env.ALLOWED_HOSTNAMES || '').split(',').map((s) => s.trim()).filter(Boolean);
  return out.success === true && (hosts.length === 0 || hosts.includes(out.hostname));
}

function textFrom(result) {
  if (!result) return '';
  if (typeof result === 'string') return result;
  if (typeof result.response === 'string') return result.response;
  const c = result.choices && result.choices[0];
  if (c && c.message && typeof c.message.content === 'string') return c.message.content;
  return '';
}

function clean(text) {
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^[\s\S]*<\/think>/i, '')
    .replace(/<\|?channel\|?>[\s\S]*?<\|?message\|?>/gi, '')
    .replace(/^#+\s*/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^\s*[*•]\s+/gm, '- ')
    .trim()
    .slice(0, 2500);
}

// GET /scores: live and recent results, shared by every visitor through a 60-second edge cache,
// so ESPN sees at most about one request per minute per Cloudflare location.
async function scores(request, env, ctx) {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const cors = allowed.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {};
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET' } });
  if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });
  const cache = caches.default;
  const key = new Request('https://plainworld-cache.invalid/scores-v1');
  let res = await cache.match(key);
  if (!res) {
    let body;
    try { body = await collectScores(); } catch (e) { body = { error: 'unavailable', matches: [] }; }
    res = new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60' } });
    if (body.matches?.length) ctx.waitUntil(cache.put(key, res.clone()));
  }
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(cors)) out.headers.set(k, v);
  out.headers.set('Cache-Control', 'public, max-age=30');
  return out;
}

// GET /hangout (WebSocket): the shared cafe. Rooms 1 to 6 hold up to 32 visitors each; the page
// tries the next room when one is full. Only the site's own pages may connect.
async function hangout(request, env, url) {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return new Response('Forbidden', { status: 403 });
  if (!env.HANGOUT) return new Response('Hangout is not set up', { status: 503 });
  if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
  const room = Math.max(1, Math.min(6, Number(url.searchParams.get('room')) || 1));
  const stub = env.HANGOUT.get(env.HANGOUT.idFromName(`cafe-${room}`));
  return stub.fetch(request);
}

function userMessage(q, notes) {
  if (!notes.length) return q;
  const ref = notes.map((n) => `[${n.title}] ${n.text}`).join('\n\n').slice(0, 7000);
  return `Reference notes from Wikipedia (may be incomplete):\n${ref}\n\nQuestion: ${q}`;
}

// Looks up Wikipedia first, then asks the models in order. Returns null if every model fails.
async function answer(q, env) {
  let notes = [];
  try { notes = await wikiContext(q); } catch (e) { console.log('wiki failed', String(e).slice(0, 200)); }
  const messages = [{ role: 'system', content: SYSTEM }, { role: 'user', content: userMessage(q, notes) }];
  const models = (env.MODELS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const max = Number(env.MAX_TOKENS || 700);
  for (const model of models) {
    try {
      // Newer models (Gemma 4 and later) take max_completion_tokens and can think first; older ones take max_tokens.
      const modern = /gemma-4|gpt-oss|qwen3|glm/.test(model);
      const opts = modern
        ? { messages, max_completion_tokens: max, temperature: 0.2, chat_template_kwargs: { enable_thinking: false } }
        : { messages, max_tokens: max, temperature: 0.2 };
      const result = await env.AI.run(model, opts);
      const text = clean(textFrom(result));
      if (text) return { answer: text, model, sources: notes.map((n) => ({ title: n.title, url: n.url })) };
      console.log('empty answer', model, JSON.stringify(result).slice(0, 300));
    } catch (e) {
      console.log('model failed', model, String(e).slice(0, 200));
    }
  }
  return null;
}

// GET /check: runs one fixed question through the whole pipeline, so the owner (or Claude) can see
// which model answers and that answers are specific. Cached 30 minutes, so it costs almost nothing.
async function selfCheck(ctx, env) {
  const cache = caches.default;
  const key = new Request('https://plainworld-cache.invalid/check-v2');
  const hit = await cache.match(key);
  if (hit) return hit;
  const t = Date.now();
  const out = await answer('How many bones are in the adult human body?', env);
  const res = new Response(JSON.stringify({ ok: Boolean(out), ms: Date.now() - t, checked: new Date().toISOString(), ...(out || {}) }, null, 1), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=1800' },
  });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cors = corsFor(request, env);

    if (url.pathname === '/health') return new Response('ok');
    if (url.pathname === '/scores') return scores(request, env, ctx);
    if (url.pathname === '/check') return selfCheck(ctx, env);
    if (url.pathname === '/hangout') return hangout(request, env, url);
    if (url.pathname !== '/answer') return new Response('Not found', { status: 404 });
    if (!cors) return new Response('Forbidden', { status: 403 });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return json({ error: 'method' }, 405, cors);

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (env.PER_VISITOR) {
      const { success } = await env.PER_VISITOR.limit({ key: ip });
      if (!success) return json({ error: 'slow_down', message: 'Too many questions at once. Please wait a minute.' }, 429, cors);
    }

    let data;
    try { data = await request.json(); } catch { return json({ error: 'bad_request' }, 400, cors); }
    const q = String(data.q || '').replace(/\s+/g, ' ').trim();
    if (q.length < 3 || q.length > 200) return json({ error: 'bad_question', message: 'Please ask a question between 3 and 200 characters.' }, 400, cors);

    if (!(await checkHuman(String(data.token || ''), ip, env))) return json({ error: 'not_verified', message: 'Human check failed. Please try again.' }, 403, cors);

    const out = await answer(q, env);
    if (out) return json(out, 200, cors);
    return json({ error: 'unavailable', message: 'AI answers are resting for now (the free daily allowance may be used up).' }, 503, cors);
  },
};
