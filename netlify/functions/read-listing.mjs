// Dira Studio: reads a listing (text, screenshot, link or voice) with OpenAI.
// The key lives only in Netlify env: OPENAI_API_KEY.
const OAI = 'https://api.openai.com/v1';
const CHAT = [process.env.AI_MODEL, 'gpt-4.1-mini', 'gpt-4o-mini'].filter(Boolean);
const STT = [process.env.AI_STT_MODEL, 'gpt-4o-mini-transcribe', 'whisper-1'].filter(Boolean);
const CODES = (process.env.ACCESS_IDS || 'yossi').split(',').map(s => s.trim()).filter(Boolean);
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const FEATS = ['balcony','parking','elevator','safe','storage','ac','garden','pool','basement','guest'];
const PTYPES = ['apt','garden','penthouse','duplex','house','cottage','semi','studio','unit','land','office','shop','other'];

// The key as pasted in Netlify, cleaned of quotes, spaces, "Bearer " or "OPENAI_API_KEY=" by mistake.
function cleanKey(){
  const raw = String(process.env.OPENAI_API_KEY || '');
  const m = raw.match(/sk-[A-Za-z0-9_\-]{20,}/);
  return m ? m[0] : raw.trim().replace(/^["']|["']$/g, '');
}
function keyInfo(){
  const raw = String(process.env.OPENAI_API_KEY || ''), k = cleanKey();
  return { present: !!raw, rawLength: raw.length, cleanLength: k.length, startsWith: k.slice(0, 8), looksRight: /^sk-[A-Za-z0-9_\-]{40,}$/.test(k), hadExtra: raw !== k, spacesInside: /\s/.test(raw.trim()) };
}
const H = { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' };
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: H });
const err = (code, status = 400) => out({ error: code }, status);

async function oai(path, body, isForm) {
  const r = await fetch(OAI + path, {
    method: 'POST',
    headers: isForm ? { authorization: 'Bearer ' + cleanKey() } : { authorization: 'Bearer ' + cleanKey(), 'content-type': 'application/json' },
    body: isForm ? body : JSON.stringify(body)
  });
  const t = await r.text();
  if (!r.ok) { const e = new Error('oai ' + r.status + ' ' + t.slice(0, 300)); e.status = r.status; throw e; }
  return isForm ? t : JSON.parse(t);
}

async function transcribe(dataUrl, lang) {
  const m = /^data:([^,]+?);base64,(.+)$/s.exec(dataUrl || '');
  if (!m) throw Object.assign(new Error('bad audio'), { code: 'badaudio' });
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 12e6) throw Object.assign(new Error('too big'), { code: 'toobig' });
  const ext = m[1].includes('mp4') ? 'mp4' : m[1].includes('ogg') ? 'ogg' : m[1].includes('mpeg') ? 'mp3' : 'webm';
  let last;
  for (const model of STT) {
    try {
      const f = new FormData();
      f.append('file', new Blob([buf], { type: m[1].split(';')[0] }), 'rec.' + ext);
      f.append('model', model);
      f.append('response_format', 'text');
      if (lang === 'he' || lang === 'en' || lang === 'fr') f.append('language', lang);
      return (await oai('/audio/transcriptions', f, true)).trim();
    } catch (e) { last = e; if (e.status === 401) break; }
  }
  throw last;
}

function strip(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ').trim();
}

async function readPage(url) {
  let u; try { u = new URL(url); } catch { throw Object.assign(new Error('bad url'), { code: 'badurl' }); }
  if (!/^https?:$/.test(u.protocol)) throw Object.assign(new Error('bad url'), { code: 'badurl' });
  const r = await fetch(u, { headers: { 'user-agent': UA, 'accept-language': 'he-IL,he;q=0.9,en;q=0.8', accept: 'text/html,*/*' }, redirect: 'follow', signal: AbortSignal.timeout(12000) });
  const html = (await r.text()).slice(0, 2e6);
  if (r.status === 403 || r.status === 429 || /captcha|are you a human|perimeterx|px-captcha|cf-challenge|shieldsquare/i.test(html.slice(0, 50000)) && html.length < 60000) {
    throw Object.assign(new Error('blocked'), { code: 'blocked' });
  }
  if (!r.ok) throw Object.assign(new Error('fetch ' + r.status), { code: 'blocked' });
  const imgs = [];
  const add = s => { try { const a = new URL(s.replace(/&amp;/g, '&'), u).href; if (/^https?:/.test(a) && !/logo|icon|sprite|avatar|favicon|\.svg(\?|$)/i.test(a) && !imgs.includes(a)) imgs.push(a); } catch {} };
  for (const m of html.matchAll(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)(?::url)?["'][^>]*content=["']([^"']+)/gi)) add(m[1]);
  for (const m of html.matchAll(/<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']og:image/gi)) add(m[1]);
  for (const m of html.matchAll(/["'](https?:\/\/[^"'\s]+?\.(?:jpe?g|webp|png)(?:\?[^"'\s]*)?)["']/gi)) { if (imgs.length > 30) break; add(m[1]); }
  const title = (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || '';
  const desc = (/<meta[^>]+(?:name|property)=["'](?:og:)?description["'][^>]*content=["']([^"']*)/i.exec(html) || [])[1] || '';
  const text = (title + '\n' + desc + '\n' + strip(html)).slice(0, 14000);
  if (text.replace(/\s/g, '').length < 80) throw Object.assign(new Error('empty'), { code: 'blocked' });
  return { text, imgs: imgs.slice(0, 30) };
}

const SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['deal','price','porq','rooms','baths','sqm','floor','plot','ptype','street','hood','city','headline','feats','photos'],
  properties: {
    deal: { type: 'string', enum: ['sale','rent','unknown'] },
    price: { type: ['number','null'] }, porq: { type: 'boolean' },
    rooms: { type: ['number','null'] }, baths: { type: ['number','null'] },
    sqm: { type: ['number','null'] }, floor: { type: ['string','null'] }, plot: { type: ['number','null'] },
    ptype: { type: ['string','null'], enum: [...PTYPES, null] },
    street: { type: ['string','null'] }, hood: { type: ['string','null'] }, city: { type: ['string','null'] },
    headline: { type: ['string','null'] },
    feats: { type: 'array', items: { type: 'string', enum: FEATS } },
    photos: { type: 'array', items: { type: 'string' } }
  }
};

function prompt(lang, imgs) {
  const L = { he: 'Hebrew', fr: 'French' }[lang] || 'English';
  return `You read Israeli real estate listings and return structured fields for a listing card.
Rules:
- Only use facts that are in the input. Never guess. Use null when a value is missing.
- deal: "sale" or "rent" only if the input says so or the price makes it obvious (monthly rent vs millions). Otherwise "unknown".
- price: a number in shekels (2.65 million = 2650000; 7,500 per month = 7500). porq true only if it says price on request.
- rooms can be a half number (3.5). floor as written ("3", "ground", "3 of 8").
- street, hood (neighborhood) and city in ${L}. Keep street names as people say them.
- headline: one short selling line in ${L}, max 60 characters, from the listing's best real feature. No price, no rooms count, no exclamation marks, no made-up claims.
- feats: only features clearly mentioned. "ממ\"ד" = safe, "מחסן" = storage, "מעלית" = elevator, "חניה" = parking, "מרפסת"/"מרפסת סוכה" = balcony, "מיזוג" = ac, "גינה" = garden, "בריכה" = pool, "מרתף" = basement, "יחידת הורים"/"יחידת אירוח" = guest.
- ptype: apt (apartment), garden (garden apartment), penthouse, duplex, house (private house), cottage, semi (semi-detached), studio, unit (housing unit), land, office, shop, other.
- photos: ${imgs && imgs.length ? 'pick up to 4 URLs from the candidate list that look like photos of this property (largest, not logos, not other listings). Best photo first.' : 'return an empty array.'}`;
}

async function extract({ text, image, lang, imgs }) {
  const content = [];
  let t = text ? 'Listing:\n' + text : 'Read the listing in the screenshot.';
  if (imgs && imgs.length) t += '\n\nPhoto candidates:\n' + imgs.join('\n');
  content.push({ type: 'text', text: t });
  if (image) content.push({ type: 'image_url', image_url: { url: image, detail: 'high' } });
  let last;
  for (const model of CHAT) {
    try {
      const r = await oai('/chat/completions', {
        model, temperature: 0,
        messages: [{ role: 'system', content: prompt(lang, imgs) }, { role: 'user', content }],
        response_format: { type: 'json_schema', json_schema: { name: 'listing', strict: true, schema: SCHEMA } }
      });
      const o = JSON.parse(r.choices[0].message.content);
      o.photos = (o.photos || []).filter(p => imgs && imgs.includes(p)).slice(0, 4);
      if (o.headline && o.headline.length > 60) o.headline = o.headline.slice(0, 60).replace(/\s+\S*$/, '');
      return o;
    } catch (e) { last = e; if (e.status === 401) break; }
  }
  throw last;
}

async function proxyImage(url) {
  let u; try { u = new URL(url); } catch { return new Response('bad', { status: 400 }); }
  if (!/^https?:$/.test(u.protocol) || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(u.hostname)) return new Response('bad', { status: 400 });
  const r = await fetch(u, { headers: { 'user-agent': UA, referer: u.origin + '/' }, signal: AbortSignal.timeout(12000) });
  const type = r.headers.get('content-type') || '';
  if (!r.ok || !type.startsWith('image/')) return new Response('bad', { status: 415 });
  const buf = await r.arrayBuffer();
  if (buf.byteLength > 8e6) return new Response('too big', { status: 413 });
  return new Response(buf, { headers: { 'content-type': type, 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=86400' } });
}

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response('', { headers: H });
  const q = new URL(req.url).searchParams;
  if (req.method === 'GET' && q.get('check') === 'key') return out(keyInfo());
  if (req.method === 'GET' && q.get('img')) {
    if (!CODES.includes(q.get('code') || '')) return new Response('no', { status: 403 });
    try { return await proxyImage(q.get('img')); } catch { return new Response('bad', { status: 502 }); }
  }
  if (req.method !== 'POST') return err('method', 405);
  if (!process.env.OPENAI_API_KEY) return err('nokey', 503);
  let b; try { b = await req.json(); } catch { return err('badjson'); }
  if (!CODES.includes(b.code || '')) return err('code', 403);
  try {
    if (b.mode === 'audio') return out({ text: await transcribe(b.audio, b.lang) });
    let text = (b.text || '').slice(0, 14000), imgs = null, source = b.image ? 'shot' : 'text';
    if (b.url) { const p = await readPage(b.url); text = p.text; imgs = p.imgs; source = 'link'; }
    if (!text && !b.image) return err('empty');
    const o = await extract({ text, image: b.image, lang: b.lang, imgs });
    o.source = source;
    return out(o);
  } catch (e) {
    console.log('read-listing', e.code || '', e.message, JSON.stringify(keyInfo()));
    return err(e.code || (e.status === 401 ? 'nokey' : 'fail'), e.code === 'blocked' ? 422 : 500);
  }
};
