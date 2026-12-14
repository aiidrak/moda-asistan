// Mode-Assistent AI proxy (Cloudflare Worker).
// The page posts {prompt, images:[dataURL...], tier}; this Worker adds the secret API key and asks Claude.
// Secrets/vars to set in Cloudflare: ANTHROPIC_API_KEY (secret), ALLOWED_ORIGINS (comma list, e.g. https://aiidrak.github.io)
// Raw HTTP is used on purpose: this file is pasted into the Cloudflare dashboard editor, which has no npm build step.

const MODEL = 'claude-opus-5-5';
const EFFORT = { fast: 'low', default: 'medium', complex: 'high' };
const MAX_IMAGES = 6, MAX_BODY = 12 * 1024 * 1024;

function cors(origin, env) {
  const ok = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const allow = ok.includes(origin) ? origin : '';
  return { 'Access-Control-Allow-Origin': allow, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
}
const json = (obj, status, h) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...h } });

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '', h = cors(origin, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (req.method !== 'POST') return json({ error: 'method' }, 405, h);
    if (!h['Access-Control-Allow-Origin']) return json({ error: 'origin not allowed' }, 403, h);
    if (+(req.headers.get('Content-Length') || 0) > MAX_BODY) return json({ error: 'too large' }, 413, h);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400, h); }
    const prompt = String(body.prompt || '').slice(0, 20000);
    const images = Array.isArray(body.images) ? body.images.slice(0, MAX_IMAGES) : [];
    if (!prompt) return json({ error: 'no prompt' }, 400, h);

    const content = [];
    for (const d of images) {
      const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(String(d));
      if (m) content.push({ type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } });
    }
    content.push({ type: 'text', text: prompt });

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'server-side-fallback-2026-07-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: EFFORT[body.tier] || 'medium' },
        fallbacks: 'default',
        messages: [{ role: 'user', content }],
      }),
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) return json({ error: (out.error && out.error.type) || 'upstream', status: r.status }, r.status === 429 ? 429 : 502, h);
    if (out.stop_reason === 'refusal') return json({ error: 'refusal', category: out.stop_details && out.stop_details.category }, 422, h);
    const text = (out.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    return json({ text, stop: out.stop_reason }, 200, h);
  },
};
