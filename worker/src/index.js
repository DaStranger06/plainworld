import { collectScores } from './scores.js';

// Plainworld Ask: turns a visitor's question into a short, plain-English beginner answer.
// Protections: origin allow-list, Turnstile human check, per-visitor rate limit, input size cap.
// Cost: Workers AI free allocation only. When it runs out, AI calls fail and the site falls back to Wikipedia answers.

const SYSTEM = `You are Plainworld's "Ask" helper. You explain anything to curious beginners worldwide in plain, friendly English.
Rules:
- Answer in 90 to 170 words: one clear sentence that directly answers, then short paragraphs or up to 5 bullet points.
- Use simple words. Explain any technical term in a few words.
- Give one memorable example or comparison when it helps.
- If the question is about health, law, money or safety, give general information only and suggest checking with a qualified professional for personal decisions. For emergencies, tell people to contact local emergency services.
- Your knowledge can be out of date. For news, prices, sports results or anything that changes, say so briefly and suggest checking a current source.
- If you are not sure, say so. Never invent facts, numbers, quotes or sources.
- Refuse requests for harmful, dangerous, hateful or sexual content, briefly and kindly.
- Plain text only. You may use "- " for bullets. No headings, no tables, no links.`;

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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cors = corsFor(request, env);

    if (url.pathname === '/health') return new Response('ok');
    if (url.pathname === '/scores') return scores(request, env, ctx);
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

    const models = (env.MODELS || '').split(',').map((s) => s.trim()).filter(Boolean);
    const messages = [{ role: 'system', content: SYSTEM }, { role: 'user', content: q }];
    for (const model of models) {
      try {
        const result = await env.AI.run(model, { messages, max_tokens: Number(env.MAX_TOKENS || 450), temperature: 0.3 });
        const answer = clean(textFrom(result));
        if (answer) return json({ answer, model }, 200, cors);
      } catch (e) {
        console.log('model failed', model, String(e).slice(0, 200));
      }
    }
    return json({ error: 'unavailable', message: 'AI answers are resting for now (the free daily allowance may be used up).' }, 503, cors);
  },
};
