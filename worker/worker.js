// Mode-Assistent AI proxy (Cloudflare Worker).
// The page posts {prompt, images:[dataURL...], tier}; this Worker adds the secret API key and asks Claude.
// Secrets/vars to set in Cloudflare: ANTHROPIC_API_KEY (secret), ALLOWED_ORIGINS (comma list, e.g. https://aiidrak.github.io)
// Binding for try-on: Workers AI, variable name AI. Body {mode:'tryon', person:dataURL, garment?:dataURL, prompt, seed?} -> {image:dataURL}
// Photos sent here go only to Cloudflare Workers AI, which does not store inputs or train on them.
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
    if (body.mode === 'tryon') return tryon(body, env, h);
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

const TRYON_MODEL = '@cf/black-forest-labs/flux-2-klein-4b';
function dataURLToBlob(d) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(String(d || ''));
  if (!m) return null;
  const bin = atob(m[2]), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return new Blob([u8], { type: m[1] });
}
async function tryon(body, env, h) {
  if (!env.AI) return json({ error: 'AI binding missing' }, 500, h);
  const person = dataURLToBlob(body.person), garment = dataURLToBlob(body.garment);
  if (!person) return json({ error: 'no person image' }, 400, h);
  const fd = new FormData();
  fd.append('prompt', String(body.prompt || '').slice(0, 2000));
  fd.append('input_image_0', person, 'person.jpg');
  if (garment) fd.append('input_image_1', garment, 'garment.jpg');
  fd.append('width', String(Math.min(1920, Math.max(256, body.width | 0 || 768))));
  fd.append('height', String(Math.min(1920, Math.max(256, body.height | 0 || 1152))));
  if (body.seed != null) fd.append('seed', String(body.seed | 0));
  const form = new Response(fd);
  try {
    const out = await env.AI.run(TRYON_MODEL, { multipart: { body: form.body, contentType: form.headers.get('content-type') } });
    const img = out && (out.image || (out.result && out.result.image));
    if (!img) return json({ error: 'no image', keys: Object.keys(out || {}) }, 502, h);
    return json({ image: img.startsWith('data:') ? img : 'data:image/jpeg;base64,' + img }, 200, h);
  } catch (e) {
    return json({ error: String(e && e.message || e).slice(0, 300) }, 502, h);
  }
}
