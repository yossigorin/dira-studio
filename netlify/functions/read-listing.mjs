// Dira Studio: reads a listing (text, screenshot, link or voice) with OpenAI.
// The key lives only in Netlify env: OPENAI_API_KEY.
const OAI = 'https://api.openai.com/v1';
const CHAT = [process.env.AI_MODEL, 'gpt-4.1-mini', 'gpt-4o-mini'].filter(Boolean);
const STT = [process.env.AI_STT_MODEL, 'gpt-4o-mini-transcribe', 'whisper-1'].filter(Boolean);
const CODES = (process.env.ACCESS_IDS || 'yossi').split(',').map(s => s.trim()).filter(Boolean);
// Signed-in Dira Studio agents: the request carries their Supabase sign-in token. We check it with Supabase.
const SB_URL = process.env.SUPABASE_URL || 'https://onvjkrdalprfjamoezsd.supabase.co';
const SB_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable__wihyTVOKR6ceg9bxLrj_w_88I8kUB0';
const okTokens = new Map();
async function signedIn(req) {
  const m = /^Bearer\s+(.+)$/i.exec(req.headers.get('authorization') || ''); if (!m || m[1].length < 20) return false;
  const tok = m[1], hit = okTokens.get(tok); if (hit && hit > Date.now()) return true;
  try {
    const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, authorization: 'Bearer ' + tok }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) return false; const u = await r.json(); if (!u || !u.id) return false;
    okTokens.set(tok, Date.now() + 5 * 60e3); if (okTokens.size > 500) okTokens.delete(okTokens.keys().next().value); return true;
  } catch { return false; }
}
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const FEATS = ['balcony','parking','elevator','safe','storage','ac','garden','pool','basement','guest'];
const FEATS4 = [...FEATS, 'shabbat', 'sukkah', 'renovated', 'view', 'accessible', 'furnished', 'exclusive', 'immediate'];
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
const H = { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, authorization' };
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: H });
const err = (code, status = 400) => out({ error: code }, status);

async function oai(path, body, isForm) {
  const r = await fetch(OAI + path, {
    method: 'POST',
    headers: isForm ? { authorization: 'Bearer ' + cleanKey() } : { authorization: 'Bearer ' + cleanKey(), 'content-type': 'application/json' },
    body: isForm ? body : JSON.stringify(body)
  });
  const t = await r.text();
  if (!r.ok) { const e = new Error('oai ' + r.status + ' ' + t.slice(0, 300)); e.status = r.status; if (r.status === 429 && /insufficient_quota|billing/i.test(t)) e.code = 'quota'; throw e; }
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
      f.append('prompt', lang === 'he' ? 'מודעת נדל"ן. כתבו מספרים בספרות: דירת 4 חדרים, 95 מ"ר, קומה 2, 2,500,000 ש"ח.' : 'Real estate listing. Write numbers as digits: 4-room apartment, 95 sqm, floor 2, 2,500,000 shekels.');
      if (lang === 'he' || lang === 'en' || lang === 'fr') f.append('language', lang);
      return (await oai('/audio/transcriptions', f, true)).trim();
    } catch (e) { last = e; if (e.status === 401 || e.code === 'quota') break; }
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
  required: ['deal','price','oldprice','porq','rooms','baths','sqm','floor','plot','ptype','street','hood','city','headline','feats','photos','shots','ohDate','ohFrom','ohTo'],
  properties: {
    deal: { type: 'string', enum: ['sale','rent','new','drop','sold','open','unknown'] },
    oldprice: { type: ['number','null'] },
    ohDate: { type: ['string','null'] }, ohFrom: { type: ['string','null'] }, ohTo: { type: ['string','null'] },
    price: { type: ['number','null'] }, porq: { type: 'boolean' },
    rooms: { type: ['number','null'] }, baths: { type: ['number','null'] },
    sqm: { type: ['number','null'] }, floor: { type: ['string','null'] }, plot: { type: ['number','null'] },
    ptype: { type: ['string','null'], enum: [...PTYPES, null] },
    street: { type: ['string','null'] }, hood: { type: ['string','null'] }, city: { type: ['string','null'] },
    headline: { type: ['string','null'] },
    feats: { type: 'array', items: { type: 'string', enum: FEATS } },
    photos: { type: 'array', items: { type: 'string' } },
    shots: { type: 'array', items: { type: 'integer' } }
  }
};

// Dira Studio v4 (listing-first): adds a description, parking count and more features; the headline leads with the place.
const SCHEMA4 = JSON.parse(JSON.stringify(SCHEMA));
SCHEMA4.required.push('desc', 'parkings');
SCHEMA4.properties.desc = { type: ['string','null'] };
SCHEMA4.properties.parkings = { type: ['number','null'] };
SCHEMA4.properties.feats = { type: 'array', items: { type: 'string', enum: FEATS4 } };
function prompt4(lang, imgs) {
  const L = { he: 'Hebrew', fr: 'French' }[lang] || 'English';
  return prompt(lang, imgs)
    .replace(/- headline:[^\n]*\n/, `- headline: one short line in ${L}, max 60 characters, that buyers see first. Lead with the place (street or neighborhood) and the home type, then the best real selling point, e.g. "Nachal Dolev garden apartment with parking" or "Penthouse with Old City views in Arnona". No price, no phone, no exclamation marks, nothing invented.\n- desc: a short description in ${L}, 2-4 plain sentences, using only facts from the input (layout, condition, features, location, entry date). No price, phone numbers, agent names or links. null if the input has nothing beyond the basic fields.\n- parkings: the number of parking spots if stated (\"2 חניות\" = 2), else null.\n`)
    .replace(/- feats: only features clearly mentioned\./, '- feats: only features clearly mentioned. "מעלית שבת" = shabbat, "מרפסת סוכה" = sukkah, "משופצת"/renovated = renovated, "נוף" = view, "נגישה"/accessible = accessible, "מרוהטת"/furnished = furnished, "בלעדיות"/exclusive = exclusive, "כניסה מיידית"/immediate entry = immediate.');
}

function prompt(lang, imgs) {
  const L = { he: 'Hebrew', fr: 'French' }[lang] || 'English';
  return `You read Israeli real estate listings and return structured fields for a listing card.
Rules:
- Only use facts that are in the input. Never guess. Use null when a value is missing.
- deal (the post type):
  - "new" if it says new listing / just came in / new on the market / exclusive (חדש, נכס חדש, חדש בשוק, בלעדיות, חדש בבלעדיות).
  - "drop" if the price was reduced (price drop, reduced, new price, was X now Y, ירד במחיר, ירידת מחיר, מחיר חדש). price = the new price, oldprice = the old price if given.
  - "sold" if it was sold (sold, נמכר, נמכרה).
  - "open" if it announces an open house / viewing day (open house, בית פתוח, יום פתוח). Fill ohDate as YYYY-MM-DD (today is ${new Date().toISOString().slice(0, 10)}; "Friday" means the next Friday) and ohFrom / ohTo as HH:MM.
  - "rent" if it's for rent (להשכרה, monthly rent).
  - "sale" if it says for sale (למכירה), or if the price is 100,000 or more (no rent is that high).
  - Otherwise "unknown".
- oldprice: only for a price drop, else null. ohDate/ohFrom/ohTo: only for an open house, else null.
- price: a number in shekels (2.65 million = 2650000; 7,500 per month = 7500). porq true only if it says price on request.
- rooms can be a half number (3.5). floor as written ("3", "ground", "3 of 8").
- street, hood (neighborhood) and city in ${L}. Keep street names as people say them.
- headline: one short selling line in ${L}, max 60 characters, from the listing's best real selling point (a view, a garden, renovated, quiet street, near a park…). It must NOT repeat the rooms, size, floor, price or address, and must not invent anything. If the input gives no real selling point, return null.
- Never put phone numbers, names of agents or agencies, or links in any field.
- floor: as a number string ("3"), or "0" for ground floor (קרקע / ground).
- feats: only features clearly mentioned. "ממ\"ד" = safe, "מחסן" = storage, "מעלית" = elevator, "חניה" = parking, "מרפסת"/"מרפסת סוכה" = balcony, "מיזוג" = ac, "גינה" = garden, "בריכה" = pool, "מרתף" = basement, "יחידת הורים"/"יחידת אירוח" = guest.
- ptype: apt (apartment), garden (garden apartment), penthouse, duplex, house (private house), cottage, semi (semi-detached), studio, unit (housing unit), land, office, shop, other.
- shots: the attached images are numbered from 0 in order. List the number of EVERY image that is not a clean, plain photo of a room or building: screenshots, social media posts, ads, flyers, collages of several photos, images with any overlaid text, prices, phone numbers, logos, icons, frames or app interface. Read their details. Only a single, clean photo with no added text or graphics is not a shot. When unsure, list it as a shot. Empty array if no images are attached.
- photos: ${imgs && imgs.length ? 'pick up to 4 URLs from the candidate list that look like photos of this property (largest, not logos, not other listings). Best photo first.' : 'return an empty array.'}`;
}

async function extract({ text, image, images, lang, imgs, v4 }) {
  const content = [];
  let t = text ? 'Listing:\n' + text : 'Read the listing from the attached images.';
  if (imgs && imgs.length) t += '\n\nPhoto candidates:\n' + imgs.join('\n');
  content.push({ type: 'text', text: t });
  if (image) content.push({ type: 'image_url', image_url: { url: image, detail: 'high' } });
  (images || []).forEach(u => content.push({ type: 'image_url', image_url: { url: u, detail: 'high' } }));
  let last;
  for (const model of CHAT) {
    try {
      const r = await oai('/chat/completions', {
        model, temperature: 0,
        messages: [{ role: 'system', content: v4 ? prompt4(lang, imgs) : prompt(lang, imgs) }, { role: 'user', content }],
        response_format: { type: 'json_schema', json_schema: { name: 'listing', strict: true, schema: v4 ? SCHEMA4 : SCHEMA } }
      });
      const o = JSON.parse(r.choices[0].message.content);
      o.photos = (o.photos || []).filter(p => imgs && imgs.includes(p)).slice(0, 4);
      o.shots = (o.shots || []).filter(n => Number.isInteger(n) && n >= 0 && n < (images || []).length);
      if (o.headline && o.headline.length > 60) o.headline = o.headline.slice(0, 60).replace(/\s+\S*$/, '');
      return o;
    } catch (e) { last = e; if (e.status === 401 || e.code === 'quota') break; }
  }
  throw last;
}


async function chatJSON(system, user, schema, name) {
  let last;
  for (const model of CHAT) {
    try {
      const r = await oai('/chat/completions', {
        model, temperature: 0.4,
        messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
        response_format: { type: 'json_schema', json_schema: { name, strict: true, schema } }
      });
      return JSON.parse(r.choices[0].message.content);
    } catch (e) { last = e; if (e.status === 401 || e.code === 'quota') break; }
  }
  throw last;
}
// Is the name an agent typed the same person as the name in the government broker list (usually Hebrew)? Yossi 18 Dec.
async function nameCheck(typed, official) {
  typed = String(typed || '').slice(0, 120); official = String(official || '').slice(0, 120);
  if (!typed || !official) return { same: 'unsure' };
  return chatJSON('You compare two person names. The first was typed by a real estate agent (often in English). The second is from the Israeli government broker registry (usually Hebrew, family name first or last). Decide if they are very likely the same person: transliteration, Hebrew vs English forms (Rebecca = רבקה, Yaakov = Jacob = יעקב), nicknames, missing middle names and swapped order all count as the same. Answer "yes" if clearly the same, "no" if clearly different people, "unsure" otherwise.', `Typed: ${typed}\nRegistry: ${official}`,
    { type: 'object', additionalProperties: false, properties: { same: { type: 'string', enum: ['yes', 'no', 'unsure'] } }, required: ['same'] }, 'namecheck');
}
const LANGS = { he: 'Hebrew', en: 'English', fr: 'French' };
const NOFACTS = 'Use only the facts given. Never invent features, numbers or claims. No phone numbers, no agent or agency names, no links, no emojis except at most two in the Instagram caption.';

async function writeCaption(listing, lang) {
  const L = LANGS[lang] || 'English';
  const o = await chatJSON(
    `You write social media captions for Israeli real estate agents, in ${L}. ${NOFACTS}
Write one caption for Instagram and Facebook: a short opening line with the post type and the best selling point, then 2-4 short lines with the key details (rooms, size, floor, area, price if given, main features), then a call to action to call or WhatsApp (without the number), then 3-6 relevant hashtags in ${L} on the last line (city or neighborhood, property type). Plain text with line breaks. Max 600 characters.`,
    'Listing (JSON): ' + JSON.stringify(listing),
    { type: 'object', additionalProperties: false, required: ['caption'], properties: { caption: { type: 'string' } } }, 'caption');
  return { caption: String(o.caption || '').replace(/0\d{1,2}[-\s]?\d{3}[-\s]?\d{4}/g, '').slice(0, 900) };
}

async function suggestLines(listing, lang) {
  const L = LANGS[lang] || 'English';
  const o = await chatJSON(
    `You write the one-line selling description on an Israeli real estate listing card, in ${L}. ${NOFACTS}
Give 3 different options, each max 60 characters, each a real selling point from the listing (view, light, garden, renovated, quiet, location, layout…). Do not repeat the rooms count, size, floor, price or address. No exclamation marks. If the listing has very little, keep them simple and true.`,
    'Listing (JSON): ' + JSON.stringify(listing),
    { type: 'object', additionalProperties: false, required: ['options'], properties: { options: { type: 'array', items: { type: 'string' } } } }, 'options');
  return { options: (o.options || []).map(x => String(x).trim().slice(0, 60)).filter(Boolean).slice(0, 3) };
}

async function translateFields(fields, to) {
  const L = LANGS[to] || 'English';
  const keys = Object.keys(fields || {}).filter(k => typeof fields[k] === 'string' && fields[k].trim()).slice(0, 12);
  if (!keys.length) return { fields: {} };
  const props = {}; keys.forEach(k => props[k] = { type: 'string' });
  const o = await chatJSON(
    `Translate real estate listing text into ${L}. Keep it natural for Israeli real estate. Street names and neighborhood names: write them the way people write them in ${L} (transliterate Hebrew names into English letters, e.g. "נחל דולב" → "Nahal Dolev", "רמת בית שמש א׳" → "Ramat Beit Shemesh A"; into Hebrew use the Hebrew name). Keep numbers, hashtags (translated), and line breaks. Don't add anything.`,
    JSON.stringify(Object.fromEntries(keys.map(k => [k, fields[k]]))),
    { type: 'object', additionalProperties: false, required: keys, properties: props }, 'translation');
  return { fields: o };
}

// Articles (Pro): draft from the agent's points, bring in an existing article, titles and edits.
const ART_HTML = 'Return the article body as simple HTML using only <p>, <h2>, <h3>, <ul>, <li> and <b>. No <h1>, no title inside the body, no inline styles, no links.';
const ART_RULES = 'Write as the agent, in the first person, like a knowledgeable local professional talking to a buyer. Plain, warm, specific. Short paragraphs. Use only the facts the agent gave; never invent prices, numbers, names, schools, streets or claims. If a fact is missing, leave it out. No phone numbers, no emojis, no exclamation marks, no hype words (amazing, stunning, dream). Do not mention AI.';
const artSchema = { type: 'object', additionalProperties: false, required: ['title', 'summary', 'slug', 'html'], properties: { title: { type: 'string' }, summary: { type: 'string' }, slug: { type: 'string' }, html: { type: 'string' } } };
const cleanSlug = x => String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const artOut = o => ({ title: String(o.title || '').slice(0, 120), summary: String(o.summary || '').slice(0, 300), slug: cleanSlug(o.slug), html: String(o.html || '').slice(0, 50000) });
async function articleAI(b) {
  const L = LANGS[b.lang] || 'English', kind = b.kind;
  const seo = `The article will be read by home buyers on Google and by AI assistants, so: a clear specific title (max 70 characters) that says what the reader learns; a summary of one or two sentences (max 160 characters); 2-5 <h2> subheadings that are real questions or topics buyers search for; a short "Questions buyers ask" section at the end with 2-3 <h3> questions and short answers, only if the facts allow. The slug is a short English URL slug (lowercase words joined by hyphens, max 6 words), even when the article is in Hebrew.`;
  if (kind === 'draft') {
    const topic = String(b.topic || '').slice(0, 200), notes = String(b.notes || '').slice(0, 6000);
    if (!topic && !notes) throw Object.assign(new Error('empty'), { code: 'empty' });
    return artOut(await chatJSON(`You write articles for an Israeli real estate agent's page on Dira Deals, in ${L}. ${ART_RULES} ${seo} Length: 350 to 700 words, depending on how much the agent gave you. ${ART_HTML}`,
      `Topic: ${topic}\nThe agent's points:\n${notes}`, artSchema, 'article'));
  }
  if (kind === 'import') {
    const text = String(b.text || '').slice(0, 30000);
    if (text.trim().length < 40) throw Object.assign(new Error('empty'), { code: 'empty' });
    return artOut(await chatJSON(`You prepare an article the agent already wrote for their page on Dira Deals. Keep the agent's own words and order: do not rewrite, shorten or add facts. Only: fix obvious typos, split it into paragraphs, add <h2> subheadings where the topic changes (if there are none), turn obvious lists into <ul>, remove hashtags, emojis and "like/comment/follow" lines, and write a title (max 70 characters, keep the agent's title if there is one), a summary (max 160 characters) and an English URL slug. Write the title and summary in the article's own language. ${ART_HTML}`,
      text, artSchema, 'article'));
  }
  if (kind === 'title') {
    const o = await chatJSON(`Suggest 3 different titles, in ${L}, for this real estate article on an agent's page. Each max 70 characters, specific, says what the reader learns, the kind of words buyers search for. No clickbait, no exclamation marks, no quotes around them.`,
      `Current title: ${String(b.title || '').slice(0, 200)}\nArticle:\n${String(b.html || '').replace(/<[^>]+>/g, ' ').slice(0, 8000)}`,
      { type: 'object', additionalProperties: false, required: ['options'], properties: { options: { type: 'array', items: { type: 'string' } } } }, 'titles');
    return { options: (o.options || []).map(x => String(x).trim().slice(0, 90)).filter(Boolean).slice(0, 3) };
  }
  const ACTS = {
    subheadings: 'Add clear <h2> subheadings where the topic changes. Do not change any other words.',
    fix: 'Fix spelling, grammar and punctuation only. Keep the agent\'s words, tone and structure.',
    shorter: 'Make it about 30% shorter by cutting repetition and filler. Keep every fact and the structure.',
    faq: 'Add a short "Questions buyers ask" section at the end (an <h2>, then 2-3 <h3> questions with short answers) using only facts already in the article. If there already is one, improve it. Keep the rest exactly as it is.',
    translate: `Translate the whole article, title and summary into ${b.to === 'he' ? 'Hebrew' : 'English'}, natural for Israeli real estate. Write street and neighbourhood names the way people write them in that language.`,
  };
  if (!ACTS[kind]) throw Object.assign(new Error('bad kind'), { code: 'empty' });
  return artOut(await chatJSON(`You edit a real estate article on an Israeli agent's page. ${ACTS[kind]} ${ART_RULES} ${ART_HTML} Return the title, summary and slug too (unchanged unless translating; the slug stays English).`,
    `Title: ${String(b.title || '').slice(0, 200)}\nSummary: ${String(b.summary || '').slice(0, 400)}\nArticle HTML:\n${String(b.html || '').slice(0, 30000)}`, artSchema, 'article'));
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
  if (req.method === 'GET' && q.get('img')) {
    if (!CODES.includes(q.get('code') || '')) return new Response('no', { status: 403 });
    try { return await proxyImage(q.get('img')); } catch { return new Response('bad', { status: 502 }); }
  }
  if (req.method !== 'POST') return err('method', 405);
  if (!process.env.OPENAI_API_KEY) return err('nokey', 503);
  let b; try { b = await req.json(); } catch { return err('badjson'); }
  if (!CODES.includes(b.code || '') && !(await signedIn(req))) return err('code', 403);
  try {
    if (b.mode === 'audio') return out({ text: await transcribe(b.audio, b.lang) });
    const L = b.listing && typeof b.listing === 'object' ? b.listing : null;
    if (b.mode === 'caption') { if (!L) return err('empty'); return out(await writeCaption(L, b.lang)); }
    if (b.mode === 'suggest') { if (!L) return err('empty'); return out(await suggestLines(L, b.lang)); }
    if (b.mode === 'translate') return out(await translateFields(b.fields, b.to));
    if (b.mode === 'namecheck') return out(await nameCheck(b.typed, b.official));
    if (b.mode === 'article') return out(await articleAI(b));
    const images = Array.isArray(b.images) ? b.images.filter(u => typeof u === 'string' && u.startsWith('data:image/')).slice(0, 5) : [];
    let text = (b.text || '').slice(0, 14000), imgs = null, source = (b.image || images.length) ? 'shot' : 'text';
    if (b.url) { const p = await readPage(b.url); text = p.text; imgs = p.imgs; source = 'link'; }
    if (!text && !b.image && !images.length) return err('empty');
    const o = await extract({ text, image: b.image, images, lang: b.lang, imgs, v4: b.v === 4 });
    o.source = source;
    return out(o);
  } catch (e) {
    console.log('read-listing', e.code || '', e.message);
    return err(e.code || (e.status === 401 ? 'nokey' : 'fail'), e.code === 'blocked' ? 422 : e.code === 'quota' ? 402 : 500);
  }
};
