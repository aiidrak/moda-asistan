// Mode-Assistent AI proxy (Cloudflare Worker).
// The page posts {prompt, images:[dataURL...], tier}; this Worker adds the secret API key and asks Claude.
// Secrets/vars to set in Cloudflare: ANTHROPIC_API_KEY (secret), ALLOWED_ORIGINS (comma list, e.g. https://aiidrak.github.io)
// Body {mode:'find', pieces:[{isim,renk,kesim,tur,size,brandSizes:{Brand:size}}], cut} -> {items:[{i,shop,brand,url,title,price,image,size,inStock}]}: Claude web search in the shops below.
// Test archive: R2 bucket binding ARCHIVE + secret TEST_CODE. POST /archive/put?name=, /archive/list, /archive/get?name=, /archive/ping with header X-Test-Code.
// Codes: TEST_CODE is the one admin code (sees every device's records). Each device gets its own code when it is first
// opened: the app sends POST /archive/addcode {who, code} (no code needed, the link is team only), and the Worker keeps it in R2 under _codes/.
// A device code sees only its own records. Optional TEAM_CODES (name=code, comma separated) adds codes by hand.
// Every request (AI, try-on, shop search, archive) needs one of these codes in X-Test-Code.
// The name of the code used is stored with every upload and shown in the media folder and test report.
// Binding for try-on: Workers AI, variable name AI. Body {mode:'tryon', person:dataURL, garment?:dataURL, prompt, seed?} -> {image:dataURL}
// Photos sent here go only to Cloudflare Workers AI, which does not store inputs or train on them.
// Raw HTTP is used on purpose: this file is pasted into the Cloudflare dashboard editor, which has no npm build step.

const MODEL = 'claude-opus-5-5';
const EFFORT = { fast: 'low', default: 'medium', complex: 'high' };
const MAX_IMAGES = 6, MAX_BODY = 12 * 1024 * 1024;

function cors(origin, env) {
  const ok = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const allow = ok.includes(origin) ? origin : '';
  return { 'Access-Control-Allow-Origin': allow, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, X-Test-Code', 'Vary': 'Origin' };
}
const json = (obj, status, h) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...h } });

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '', h = cors(origin, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (req.method !== 'POST') return json({ error: 'method' }, 405, h);
    if (!h['Access-Control-Allow-Origin']) return json({ error: 'origin not allowed' }, 403, h);
    const path = new URL(req.url).pathname;
    if (path.startsWith('/archive/')) return archive(req, env, h, path);
    // team only: AI, try-on and shop search also need the team code (same TEST_CODE and the same lock as the archive)
    const denied = await codeCheck(req, env, h);
    if (denied) return denied;
    if (+(req.headers.get('Content-Length') || 0) > MAX_BODY) return json({ error: 'too large' }, 413, h);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400, h); }
    if (body.mode === 'tryon') return tryon(body, env, h);
    if (body.mode === 'find') return findProducts(body, env, h);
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

const SHOP_DOMAINS = ['zalando.de', 'aboutyou.de', 'cos.com', 'hm.com', 'asos.com'];
async function callClaude(env, payload) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'anthropic-beta': 'server-side-fallback-2026-07-01', 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return { ok: r.ok, status: r.status, out: await r.json().catch(() => ({})) };
}
async function findProducts(body, env, h) {
  const pieces = (Array.isArray(body.pieces) ? body.pieces : []).slice(0, 6).map((p, i) => ({
    i, type: String(p.tur || '').slice(0, 40), name: String(p.isim || '').slice(0, 120), colour: String(p.renk || '').slice(0, 60),
    cut: String(p.kesim || '').slice(0, 60), size: String(p.size || '').slice(0, 30),
    brandSizes: Object.fromEntries(Object.entries(p.brandSizes && typeof p.brandSizes === 'object' ? p.brandSizes : {}).slice(0, 80).map(([k, v]) => [String(k).slice(0, 40), String(v).slice(0, 16)])) }));
  if (!pieces.length) return json({ error: 'no pieces' }, 400, h);
  const gender = /erkek|herren|men/i.test(String(body.cut || '')) ? 'men' : 'women';
  const prompt = `Find real products to buy for this outfit (${gender}'s fashion, German shops).\n` +
    `Pieces (JSON): ${JSON.stringify(pieces)}\n` +
    `For each piece, search only these shops: ${SHOP_DOMAINS.join(', ')}. Pick one product that is listed right now and matches the type, colour and cut as closely as possible. ` +
    `"size" is the general EU size; "brandSizes" maps a brand to the person's size from that brand's own size chart. When the product's brand is in brandSizes, use that size instead of "size". ` +
    `The url must be the product detail page of that single product (not a search, category or brand page). Open the page with web_fetch to confirm it exists and to check whether the given size is in stock. ` +
    `Answer with JSON only, no other text: {"items":[{"i":0,"shop":"Zalando","brand":"Mango","url":"https://...","title":"...","price":"49,95 €","image":"https://... product image url or empty","size":"M","inStock":true|false|null}]}. ` +
    `Use null for inStock when the page does not show stock per size. Leave out a piece only if nothing fitting exists.`;
  const tools = [
    { type: 'web_search_20260318', name: 'web_search', max_uses: 8, allowed_domains: SHOP_DOMAINS },
    { type: 'web_fetch_20260318', name: 'web_fetch', max_uses: 8, allowed_domains: SHOP_DOMAINS },
  ];
  const messages = [{ role: 'user', content: prompt }];
  let container, out;
  for (let turn = 0; turn < 5; turn++) {
    const payload = { model: MODEL, max_tokens: 16000, output_config: { effort: 'low' }, fallbacks: 'default', tools, messages };
    if (container) payload.container = container;
    const r = await callClaude(env, payload);
    out = r.out;
    if (!r.ok) return json({ error: (out.error && (out.error.message || out.error.type)) || 'upstream', status: r.status }, r.status === 429 ? 429 : 502, h);
    if (out.container && out.container.id) container = out.container.id;
    if (out.stop_reason !== 'pause_turn') break;
    messages.push({ role: 'assistant', content: out.content });
  }
  if (out.stop_reason === 'refusal') return json({ error: 'refusal' }, 422, h);
  const text = (out.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  const m = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
  let items = [];
  try { items = JSON.parse(m).items || []; } catch { return json({ error: 'no json', text: text.slice(0, 300) }, 502, h); }
  const okUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' && SHOP_DOMAINS.some(d => x.hostname === d || x.hostname.endsWith('.' + d)); } catch { return false; } };
  items = items.filter(x => x && okUrl(x.url)).map(x => ({ i: x.i | 0, shop: String(x.shop || ''), brand: String(x.brand || '').slice(0, 40), url: x.url, title: String(x.title || ''), price: String(x.price || ''),
    image: okUrl(x.image) || /^https:\/\//.test(x.image || '') ? String(x.image) : '', size: String(x.size || ''), inStock: x.inStock === true ? true : x.inStock === false ? false : null }));
  return json({ items }, 200, h);
}

const ARCH_MAX = 60 * 1024 * 1024;
function sameCode(a, b) { a = String(a || ''); b = String(b || ''); if (!a || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
// null = code accepted; otherwise the refusal to send. Without TEST_CODE set, everything stays open as before.
let codeCache = null, codeCacheT = 0;
async function storedCodes(env) {
  if (!env.ARCHIVE) return [];
  if (codeCache && Date.now() - codeCacheT < 30000) return codeCache;
  const out = [];
  try {
    const r = await env.ARCHIVE.list({ prefix: '_codes/', limit: 1000, include: ['customMetadata'] });
    for (const o of r.objects) { const m = o.customMetadata || {}; if (m.who && m.code) out.push({ who: m.who, code: m.code }); }
  } catch {}
  codeCache = out; codeCacheT = Date.now();
  return out;
}
async function teamCodes(env) {
  const out = [];
  if (env.TEST_CODE) out.push({ who: 'Admin', code: String(env.TEST_CODE).trim(), admin: true });
  for (const p of String(env.TEAM_CODES || '').split(',')) {
    const i = p.lastIndexOf('='); if (i < 1) continue;
    const who = p.slice(0, i).trim().replace(/[^A-Za-z0-9 ._-]/g, '').slice(0, 40), code = p.slice(i + 1).trim();
    if (who && code) out.push({ who, code });
  }
  return out.concat(await storedCodes(env));
}
// the name of the matching code, or '' (every code is compared, so the time does not tell which one was close)
async function whoOf(req, env) { const c = req.headers.get('X-Test-Code'); let who = ''; for (const x of await teamCodes(env)) if (sameCode(c, x.code) && !who) who = x.who; return who; }
async function codeCheck(req, env, h) {
  if (!(await teamCodes(env)).length) return null;
  if (!env.ARCHIVE) return (await whoOf(req, env)) ? null : json({ error: 'wrong code' }, 401, h);
  // brute-force guard: 5 wrong codes per IP lock the archive for that IP for 15 minutes
  const ip = (req.headers.get('CF-Connecting-IP') || 'x').replace(/[^0-9a-fA-F:.]/g, ''), lockKey = '_lock/' + ip, now = Date.now();
  let lk = null; try { const o = await env.ARCHIVE.get(lockKey); lk = o ? await o.json() : null; } catch {}
  if (lk && lk.n >= 5 && now - lk.t < 15 * 60 * 1000) return json({ error: 'too many attempts' }, 429, h);
  if (!(await whoOf(req, env))) {
    const n = lk && now - lk.t < 15 * 60 * 1000 ? lk.n + 1 : 1;
    await env.ARCHIVE.put(lockKey, JSON.stringify({ n, t: now }));
    return json({ error: 'wrong code', left: Math.max(0, 5 - n) }, 401, h);
  }
  if (lk) await env.ARCHIVE.delete(lockKey);
  return null;
}
// a new device sets up its own name and code when it is first opened (the link is used by the team only)
async function addCode(req, env, h) {
  const ip = (req.headers.get('CF-Connecting-IP') || 'x').replace(/[^0-9a-fA-F:.]/g, ''), lockKey = '_lock/' + ip, now = Date.now();
  let lk = null; try { const o = await env.ARCHIVE.get(lockKey); lk = o ? await o.json() : null; } catch {}
  if (lk && lk.n >= 5 && now - lk.t < 15 * 60 * 1000) return json({ error: 'too many attempts' }, 429, h);
  let b = {}; try { b = await req.json(); } catch {}
  const nw = String(b.who || '').trim().replace(/[^A-Za-z0-9 ._-]/g, '').slice(0, 40), code = String(b.code || '').trim();
  if (!nw || nw === 'Admin') return json({ error: 'bad name' }, 400, h);
  if (!/^[0-9]{4,12}$/.test(code)) return json({ error: 'bad code' }, 400, h);
  const all = await teamCodes(env);
  if (all.some(x => x.who.toLowerCase() === nw.toLowerCase())) return json({ error: 'name taken' }, 409, h);
  if (all.some(x => x.code === code)) {
    // a taken code counts as a wrong try, so this cannot be used to guess codes (5 per IP, then 15 minutes)
    await env.ARCHIVE.put(lockKey, JSON.stringify({ n: lk && now - lk.t < 15 * 60 * 1000 ? lk.n + 1 : 1, t: now }));
    return json({ error: 'code taken' }, 409, h);
  }
  await env.ARCHIVE.put('_codes/' + nw.replace(/ /g, '_'), '', { customMetadata: { who: nw, code } });
  codeCache = null;
  return json({ ok: true, who: nw }, 200, h);
}
async function archive(req, env, h, path) {
  if (!env.ARCHIVE || !(await teamCodes(env)).length) return json({ error: 'archive not set up' }, 501, h);
  if (path === '/archive/addcode') return addCode(req, env, h);
  const denied = await codeCheck(req, env, h);
  if (denied) return denied;
  const who = await whoOf(req, env), admin = who === 'Admin';
  // a device code reaches only the records made with it; the admin code reaches all
  const mine = o => admin || ((o && o.customMetadata) || {}).who === who;
  if (path === '/archive/ping') return json({ ok: true, who, admin }, 200, h);
  const u = new URL(req.url), name = (u.searchParams.get('name') || '').replace(/[^A-Za-z0-9._\/-]/g, '').replace(/\.\.+/g, '.').slice(0, 200);
  if (path === '/archive/put') {
    if (!/^[A-Za-z0-9_-]{2,40}\/[A-Za-z0-9._-]{3,150}$/.test(name) || name.startsWith('_')) return json({ error: 'bad name' }, 400, h);
    if (+(req.headers.get('Content-Length') || 0) > ARCH_MAX) return json({ error: 'too large' }, 413, h);
    const had = await env.ARCHIVE.head(name);
    if (had && !mine(had)) return json({ error: 'not yours' }, 403, h);
    const type = (req.headers.get('Content-Type') || 'application/octet-stream').slice(0, 60);
    const meta = { device: (u.searchParams.get('device') || '').slice(0, 60), kind: (u.searchParams.get('kind') || '').slice(0, 40), who };
    await env.ARCHIVE.put(name, req.body, { httpMetadata: { contentType: type }, customMetadata: meta });
    return json({ ok: true, name }, 200, h);
  }
  if (path === '/archive/list') {
    const out = []; let cursor;
    for (let i = 0; i < 10; i++) {
      const r = await env.ARCHIVE.list({ cursor, limit: 1000, include: ['customMetadata', 'httpMetadata'] });
      for (const o of r.objects) if (!o.key.startsWith('_') && mine(o)) out.push({ name: o.key, size: o.size, date: o.uploaded, device: [(o.customMetadata || {}).who, (o.customMetadata || {}).device].filter(Boolean).join(' · '), who: (o.customMetadata || {}).who || '', kind: (o.customMetadata || {}).kind || '', type: (o.httpMetadata || {}).contentType || '' });
      if (!r.truncated) break; cursor = r.cursor;
    }
    out.sort((a, b) => (a.date < b.date ? 1 : -1));
    return json({ items: out }, 200, h);
  }
  if (name.startsWith('_')) return json({ error: 'not found' }, 404, h);
  if (path === '/archive/get') {
    const o = await env.ARCHIVE.get(name);
    if (o && !mine(o)) return json({ error: 'not found' }, 404, h);
    if (!o) return json({ error: 'not found' }, 404, h);
    return new Response(o.body, { headers: { 'Content-Type': (o.httpMetadata && o.httpMetadata.contentType) || 'application/octet-stream', 'Cache-Control': 'private, max-age=3600', ...h } });
  }
  if (path === '/archive/del') {
    if (!name) return json({ error: 'bad name' }, 400, h);
    const o = await env.ARCHIVE.head(name);
    if (o && !mine(o)) return json({ error: 'not found' }, 404, h);
    await env.ARCHIVE.delete(name); return json({ ok: true }, 200, h);
  }
  return json({ error: 'unknown' }, 404, h);
}
