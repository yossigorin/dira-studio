var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// netlify/functions/read-listing.mjs
var OAI = "https://api.openai.com/v1";
var CHAT = [process.env.AI_MODEL, "gpt-4.1-mini", "gpt-4o-mini"].filter(Boolean);
var STT = [process.env.AI_STT_MODEL, "gpt-4o-mini-transcribe", "whisper-1"].filter(Boolean);
var CODES = (process.env.ACCESS_IDS || "yossi").split(",").map((s) => s.trim()).filter(Boolean);
var SB_URL = process.env.SUPABASE_URL || "https://onvjkrdalprfjamoezsd.supabase.co";
var SB_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || "sb_publishable__wihyTVOKR6ceg9bxLrj_w_88I8kUB0";
var okTokens = /* @__PURE__ */ new Map();
async function signedIn(req) {
  const m = /^Bearer\s+(.+)$/i.exec(req.headers.get("authorization") || "");
  if (!m || m[1].length < 20) return false;
  const tok = m[1], hit = okTokens.get(tok);
  if (hit && hit > Date.now()) return true;
  try {
    const r = await fetch(SB_URL + "/auth/v1/user", { headers: { apikey: SB_KEY, authorization: "Bearer " + tok }, signal: AbortSignal.timeout(6e3) });
    if (!r.ok) return false;
    const u = await r.json();
    if (!u || !u.id) return false;
    okTokens.set(tok, Date.now() + 5 * 6e4);
    if (okTokens.size > 500) okTokens.delete(okTokens.keys().next().value);
    return true;
  } catch {
    return false;
  }
}
__name(signedIn, "signedIn");
var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
var FEATS = ["balcony", "parking", "elevator", "safe", "storage", "ac", "garden", "pool", "basement", "guest"];
var FEATS4 = [...FEATS, "shabbat", "sukkah", "renovated", "view", "accessible", "furnished", "exclusive", "immediate"];
var PTYPES = ["apt", "garden", "penthouse", "duplex", "house", "cottage", "semi", "studio", "unit", "land", "office", "shop", "other"];
function cleanKey() {
  const raw = String(process.env.OPENAI_API_KEY || "");
  const m = raw.match(/sk-[A-Za-z0-9_\-]{20,}/);
  return m ? m[0] : raw.trim().replace(/^["']|["']$/g, "");
}
__name(cleanKey, "cleanKey");
var H = { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "content-type, authorization" };
var out = /* @__PURE__ */ __name((o, status = 200) => new Response(JSON.stringify(o), { status, headers: H }), "out");
var err = /* @__PURE__ */ __name((code, status = 400) => out({ error: code }, status), "err");
async function oai(path, body, isForm) {
  const r = await fetch(OAI + path, {
    method: "POST",
    headers: isForm ? { authorization: "Bearer " + cleanKey() } : { authorization: "Bearer " + cleanKey(), "content-type": "application/json" },
    body: isForm ? body : JSON.stringify(body)
  });
  const t = await r.text();
  if (!r.ok) {
    const e = new Error("oai " + r.status + " " + t.slice(0, 300));
    e.status = r.status;
    if (r.status === 429 && /insufficient_quota|billing/i.test(t)) e.code = "quota";
    throw e;
  }
  return isForm ? t : JSON.parse(t);
}
__name(oai, "oai");
async function transcribe(dataUrl, lang) {
  const m = /^data:([^,]+?);base64,(.+)$/s.exec(dataUrl || "");
  if (!m) throw Object.assign(new Error("bad audio"), { code: "badaudio" });
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > 12e6) throw Object.assign(new Error("too big"), { code: "toobig" });
  const ext = m[1].includes("mp4") ? "mp4" : m[1].includes("ogg") ? "ogg" : m[1].includes("mpeg") ? "mp3" : "webm";
  let last;
  for (const model of STT) {
    try {
      const f = new FormData();
      f.append("file", new Blob([buf], { type: m[1].split(";")[0] }), "rec." + ext);
      f.append("model", model);
      f.append("response_format", "text");
      f.append("prompt", lang === "he" ? '\u05DE\u05D5\u05D3\u05E2\u05EA \u05E0\u05D3\u05DC"\u05DF. \u05DB\u05EA\u05D1\u05D5 \u05DE\u05E1\u05E4\u05E8\u05D9\u05DD \u05D1\u05E1\u05E4\u05E8\u05D5\u05EA: \u05D3\u05D9\u05E8\u05EA 4 \u05D7\u05D3\u05E8\u05D9\u05DD, 95 \u05DE"\u05E8, \u05E7\u05D5\u05DE\u05D4 2, 2,500,000 \u05E9"\u05D7.' : "Real estate listing. Write numbers as digits: 4-room apartment, 95 sqm, floor 2, 2,500,000 shekels.");
      if (lang === "he" || lang === "en" || lang === "fr") f.append("language", lang);
      return (await oai("/audio/transcriptions", f, true)).trim();
    } catch (e) {
      last = e;
      if (e.status === 401 || e.code === "quota") break;
    }
  }
  throw last;
}
__name(transcribe, "transcribe");
function strip(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
}
__name(strip, "strip");
async function readPage(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    throw Object.assign(new Error("bad url"), { code: "badurl" });
  }
  if (!/^https?:$/.test(u.protocol)) throw Object.assign(new Error("bad url"), { code: "badurl" });
  const r = await fetch(u, { headers: { "user-agent": UA, "accept-language": "he-IL,he;q=0.9,en;q=0.8", accept: "text/html,*/*" }, redirect: "follow", signal: AbortSignal.timeout(12e3) });
  const html = (await r.text()).slice(0, 2e6);
  if (r.status === 403 || r.status === 429 || /captcha|are you a human|perimeterx|px-captcha|cf-challenge|shieldsquare/i.test(html.slice(0, 5e4)) && html.length < 6e4) {
    throw Object.assign(new Error("blocked"), { code: "blocked" });
  }
  if (!r.ok) throw Object.assign(new Error("fetch " + r.status), { code: "blocked" });
  const imgs = [];
  const add = /* @__PURE__ */ __name((s) => {
    try {
      const a = new URL(s.replace(/&amp;/g, "&"), u).href;
      if (/^https?:/.test(a) && !/logo|icon|sprite|avatar|favicon|\.svg(\?|$)/i.test(a) && !imgs.includes(a)) imgs.push(a);
    } catch {
    }
  }, "add");
  for (const m of html.matchAll(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)(?::url)?["'][^>]*content=["']([^"']+)/gi)) add(m[1]);
  for (const m of html.matchAll(/<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']og:image/gi)) add(m[1]);
  for (const m of html.matchAll(/["'](https?:\/\/[^"'\s]+?\.(?:jpe?g|webp|png)(?:\?[^"'\s]*)?)["']/gi)) {
    if (imgs.length > 30) break;
    add(m[1]);
  }
  const title = (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || "";
  const desc = (/<meta[^>]+(?:name|property)=["'](?:og:)?description["'][^>]*content=["']([^"']*)/i.exec(html) || [])[1] || "";
  const text = (title + "\n" + desc + "\n" + strip(html)).slice(0, 14e3);
  if (text.replace(/\s/g, "").length < 80) throw Object.assign(new Error("empty"), { code: "blocked" });
  return { text, imgs: imgs.slice(0, 30) };
}
__name(readPage, "readPage");
var SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["deal", "price", "oldprice", "porq", "rooms", "baths", "sqm", "floor", "plot", "ptype", "street", "hood", "city", "headline", "feats", "photos", "shots", "ohDate", "ohFrom", "ohTo"],
  properties: {
    deal: { type: "string", enum: ["sale", "rent", "new", "drop", "sold", "open", "unknown"] },
    oldprice: { type: ["number", "null"] },
    ohDate: { type: ["string", "null"] },
    ohFrom: { type: ["string", "null"] },
    ohTo: { type: ["string", "null"] },
    price: { type: ["number", "null"] },
    porq: { type: "boolean" },
    rooms: { type: ["number", "null"] },
    baths: { type: ["number", "null"] },
    sqm: { type: ["number", "null"] },
    floor: { type: ["string", "null"] },
    plot: { type: ["number", "null"] },
    ptype: { type: ["string", "null"], enum: [...PTYPES, null] },
    street: { type: ["string", "null"] },
    hood: { type: ["string", "null"] },
    city: { type: ["string", "null"] },
    headline: { type: ["string", "null"] },
    feats: { type: "array", items: { type: "string", enum: FEATS } },
    photos: { type: "array", items: { type: "string" } },
    shots: { type: "array", items: { type: "integer" } }
  }
};
var SCHEMA4 = JSON.parse(JSON.stringify(SCHEMA));
SCHEMA4.required.push("desc", "parkings");
SCHEMA4.properties.desc = { type: ["string", "null"] };
SCHEMA4.properties.parkings = { type: ["number", "null"] };
SCHEMA4.properties.feats = { type: "array", items: { type: "string", enum: FEATS4 } };
function prompt4(lang, imgs) {
  const L = { he: "Hebrew", fr: "French" }[lang] || "English";
  return prompt(lang, imgs).replace(/- headline:[^\n]*\n/, `- headline: one short line in ${L}, max 60 characters, that buyers see first. Lead with the place (street or neighborhood) and the home type, then the best real selling point, e.g. "Nachal Dolev garden apartment with parking" or "Penthouse with Old City views in Arnona". No price, no phone, no exclamation marks, nothing invented.
- desc: a short description in ${L}, 2-4 plain sentences, using only facts from the input (layout, condition, features, location, entry date). No price, phone numbers, agent names or links. null if the input has nothing beyond the basic fields.
- parkings: the number of parking spots if stated ("2 \u05D7\u05E0\u05D9\u05D5\u05EA" = 2), else null.
`).replace(/- feats: only features clearly mentioned\./, '- feats: only features clearly mentioned. "\u05DE\u05E2\u05DC\u05D9\u05EA \u05E9\u05D1\u05EA" = shabbat, "\u05DE\u05E8\u05E4\u05E1\u05EA \u05E1\u05D5\u05DB\u05D4" = sukkah, "\u05DE\u05E9\u05D5\u05E4\u05E6\u05EA"/renovated = renovated, "\u05E0\u05D5\u05E3" = view, "\u05E0\u05D2\u05D9\u05E9\u05D4"/accessible = accessible, "\u05DE\u05E8\u05D5\u05D4\u05D8\u05EA"/furnished = furnished, "\u05D1\u05DC\u05E2\u05D3\u05D9\u05D5\u05EA"/exclusive = exclusive, "\u05DB\u05E0\u05D9\u05E1\u05D4 \u05DE\u05D9\u05D9\u05D3\u05D9\u05EA"/immediate entry = immediate.');
}
__name(prompt4, "prompt4");
function prompt(lang, imgs) {
  const L = { he: "Hebrew", fr: "French" }[lang] || "English";
  return `You read Israeli real estate listings and return structured fields for a listing card.
Rules:
- Only use facts that are in the input. Never guess. Use null when a value is missing.
- deal (the post type):
  - "new" if it says new listing / just came in / new on the market / exclusive (\u05D7\u05D3\u05E9, \u05E0\u05DB\u05E1 \u05D7\u05D3\u05E9, \u05D7\u05D3\u05E9 \u05D1\u05E9\u05D5\u05E7, \u05D1\u05DC\u05E2\u05D3\u05D9\u05D5\u05EA, \u05D7\u05D3\u05E9 \u05D1\u05D1\u05DC\u05E2\u05D3\u05D9\u05D5\u05EA).
  - "drop" if the price was reduced (price drop, reduced, new price, was X now Y, \u05D9\u05E8\u05D3 \u05D1\u05DE\u05D7\u05D9\u05E8, \u05D9\u05E8\u05D9\u05D3\u05EA \u05DE\u05D7\u05D9\u05E8, \u05DE\u05D7\u05D9\u05E8 \u05D7\u05D3\u05E9). price = the new price, oldprice = the old price if given.
  - "sold" if it was sold (sold, \u05E0\u05DE\u05DB\u05E8, \u05E0\u05DE\u05DB\u05E8\u05D4).
  - "open" if it announces an open house / viewing day (open house, \u05D1\u05D9\u05EA \u05E4\u05EA\u05D5\u05D7, \u05D9\u05D5\u05DD \u05E4\u05EA\u05D5\u05D7). Fill ohDate as YYYY-MM-DD (today is ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}; "Friday" means the next Friday) and ohFrom / ohTo as HH:MM.
  - "rent" if it's for rent (\u05DC\u05D4\u05E9\u05DB\u05E8\u05D4, monthly rent).
  - "sale" if it says for sale (\u05DC\u05DE\u05DB\u05D9\u05E8\u05D4), or if the price is 100,000 or more (no rent is that high).
  - Otherwise "unknown".
- oldprice: only for a price drop, else null. ohDate/ohFrom/ohTo: only for an open house, else null.
- price: a number in shekels (2.65 million = 2650000; 7,500 per month = 7500). porq true only if it says price on request.
- rooms can be a half number (3.5). floor as written ("3", "ground", "3 of 8").
- street, hood (neighborhood) and city in ${L}. Keep street names as people say them.
- headline: one short selling line in ${L}, max 60 characters, from the listing's best real selling point (a view, a garden, renovated, quiet street, near a park\u2026). It must NOT repeat the rooms, size, floor, price or address, and must not invent anything. If the input gives no real selling point, return null.
- Never put phone numbers, names of agents or agencies, or links in any field.
- floor: as a number string ("3"), or "0" for ground floor (\u05E7\u05E8\u05E7\u05E2 / ground).
- feats: only features clearly mentioned. "\u05DE\u05DE"\u05D3" = safe, "\u05DE\u05D7\u05E1\u05DF" = storage, "\u05DE\u05E2\u05DC\u05D9\u05EA" = elevator, "\u05D7\u05E0\u05D9\u05D4" = parking, "\u05DE\u05E8\u05E4\u05E1\u05EA"/"\u05DE\u05E8\u05E4\u05E1\u05EA \u05E1\u05D5\u05DB\u05D4" = balcony, "\u05DE\u05D9\u05D6\u05D5\u05D2" = ac, "\u05D2\u05D9\u05E0\u05D4" = garden, "\u05D1\u05E8\u05D9\u05DB\u05D4" = pool, "\u05DE\u05E8\u05EA\u05E3" = basement, "\u05D9\u05D7\u05D9\u05D3\u05EA \u05D4\u05D5\u05E8\u05D9\u05DD"/"\u05D9\u05D7\u05D9\u05D3\u05EA \u05D0\u05D9\u05E8\u05D5\u05D7" = guest.
- ptype: apt (apartment), garden (garden apartment), penthouse, duplex, house (private house), cottage, semi (semi-detached), studio, unit (housing unit), land, office, shop, other.
- shots: the attached images are numbered from 0 in order. List the number of EVERY image that is not a clean, plain photo of a room or building: screenshots, social media posts, ads, flyers, collages of several photos, images with any overlaid text, prices, phone numbers, logos, icons, frames or app interface. Read their details. Only a single, clean photo with no added text or graphics is not a shot. When unsure, list it as a shot. Empty array if no images are attached.
- photos: ${imgs && imgs.length ? "pick up to 4 URLs from the candidate list that look like photos of this property (largest, not logos, not other listings). Best photo first." : "return an empty array."}`;
}
__name(prompt, "prompt");
async function extract({ text, image, images, lang, imgs, v4 }) {
  const content = [];
  let t = text ? "Listing:\n" + text : "Read the listing from the attached images.";
  if (imgs && imgs.length) t += "\n\nPhoto candidates:\n" + imgs.join("\n");
  content.push({ type: "text", text: t });
  if (image) content.push({ type: "image_url", image_url: { url: image, detail: "high" } });
  (images || []).forEach((u) => content.push({ type: "image_url", image_url: { url: u, detail: "high" } }));
  let last;
  for (const model of CHAT) {
    try {
      const r = await oai("/chat/completions", {
        model,
        temperature: 0,
        messages: [{ role: "system", content: v4 ? prompt4(lang, imgs) : prompt(lang, imgs) }, { role: "user", content }],
        response_format: { type: "json_schema", json_schema: { name: "listing", strict: true, schema: v4 ? SCHEMA4 : SCHEMA } }
      });
      const o = JSON.parse(r.choices[0].message.content);
      o.photos = (o.photos || []).filter((p) => imgs && imgs.includes(p)).slice(0, 4);
      o.shots = (o.shots || []).filter((n) => Number.isInteger(n) && n >= 0 && n < (images || []).length);
      if (o.headline && o.headline.length > 60) o.headline = o.headline.slice(0, 60).replace(/\s+\S*$/, "");
      return o;
    } catch (e) {
      last = e;
      if (e.status === 401 || e.code === "quota") break;
    }
  }
  throw last;
}
__name(extract, "extract");
async function chatJSON(system, user, schema, name) {
  let last;
  for (const model of CHAT) {
    try {
      const r = await oai("/chat/completions", {
        model,
        temperature: 0.4,
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
        response_format: { type: "json_schema", json_schema: { name, strict: true, schema } }
      });
      return JSON.parse(r.choices[0].message.content);
    } catch (e) {
      last = e;
      if (e.status === 401 || e.code === "quota") break;
    }
  }
  throw last;
}
__name(chatJSON, "chatJSON");
var LANGS = { he: "Hebrew", en: "English", fr: "French" };
var NOFACTS = "Use only the facts given. Never invent features, numbers or claims. No phone numbers, no agent or agency names, no links, no emojis except at most two in the Instagram caption.";
async function writeCaption(listing, lang) {
  const L = LANGS[lang] || "English";
  const o = await chatJSON(
    `You write social media captions for Israeli real estate agents, in ${L}. ${NOFACTS}
Write one caption for Instagram and Facebook: a short opening line with the post type and the best selling point, then 2-4 short lines with the key details (rooms, size, floor, area, price if given, main features), then a call to action to call or WhatsApp (without the number), then 3-6 relevant hashtags in ${L} on the last line (city or neighborhood, property type). Plain text with line breaks. Max 600 characters.`,
    "Listing (JSON): " + JSON.stringify(listing),
    { type: "object", additionalProperties: false, required: ["caption"], properties: { caption: { type: "string" } } },
    "caption"
  );
  return { caption: String(o.caption || "").replace(/0\d{1,2}[-\s]?\d{3}[-\s]?\d{4}/g, "").slice(0, 900) };
}
__name(writeCaption, "writeCaption");
async function suggestLines(listing, lang) {
  const L = LANGS[lang] || "English";
  const o = await chatJSON(
    `You write the one-line selling description on an Israeli real estate listing card, in ${L}. ${NOFACTS}
Give 3 different options, each max 60 characters, each a real selling point from the listing (view, light, garden, renovated, quiet, location, layout\u2026). Do not repeat the rooms count, size, floor, price or address. No exclamation marks. If the listing has very little, keep them simple and true.`,
    "Listing (JSON): " + JSON.stringify(listing),
    { type: "object", additionalProperties: false, required: ["options"], properties: { options: { type: "array", items: { type: "string" } } } },
    "options"
  );
  return { options: (o.options || []).map((x) => String(x).trim().slice(0, 60)).filter(Boolean).slice(0, 3) };
}
__name(suggestLines, "suggestLines");
async function translateFields(fields, to) {
  const L = LANGS[to] || "English";
  const keys = Object.keys(fields || {}).filter((k) => typeof fields[k] === "string" && fields[k].trim()).slice(0, 12);
  if (!keys.length) return { fields: {} };
  const props = {};
  keys.forEach((k) => props[k] = { type: "string" });
  const o = await chatJSON(
    `Translate real estate listing text into ${L}. Keep it natural for Israeli real estate. Street names and neighborhood names: write them the way people write them in ${L} (transliterate Hebrew names into English letters, e.g. "\u05E0\u05D7\u05DC \u05D3\u05D5\u05DC\u05D1" \u2192 "Nahal Dolev", "\u05E8\u05DE\u05EA \u05D1\u05D9\u05EA \u05E9\u05DE\u05E9 \u05D0\u05F3" \u2192 "Ramat Beit Shemesh A"; into Hebrew use the Hebrew name). Keep numbers, hashtags (translated), and line breaks. Don't add anything.`,
    JSON.stringify(Object.fromEntries(keys.map((k) => [k, fields[k]]))),
    { type: "object", additionalProperties: false, required: keys, properties: props },
    "translation"
  );
  return { fields: o };
}
__name(translateFields, "translateFields");
async function proxyImage(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return new Response("bad", { status: 400 });
  }
  if (!/^https?:$/.test(u.protocol) || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(u.hostname)) return new Response("bad", { status: 400 });
  const r = await fetch(u, { headers: { "user-agent": UA, referer: u.origin + "/" }, signal: AbortSignal.timeout(12e3) });
  const type = r.headers.get("content-type") || "";
  if (!r.ok || !type.startsWith("image/")) return new Response("bad", { status: 415 });
  const buf = await r.arrayBuffer();
  if (buf.byteLength > 8e6) return new Response("too big", { status: 413 });
  return new Response(buf, { headers: { "content-type": type, "access-control-allow-origin": "*", "cache-control": "public, max-age=86400" } });
}
__name(proxyImage, "proxyImage");
var read_listing_default = /* @__PURE__ */ __name(async (req) => {
  if (req.method === "OPTIONS") return new Response("", { headers: H });
  const q = new URL(req.url).searchParams;
  if (req.method === "GET" && q.get("img")) {
    if (!CODES.includes(q.get("code") || "")) return new Response("no", { status: 403 });
    try {
      return await proxyImage(q.get("img"));
    } catch {
      return new Response("bad", { status: 502 });
    }
  }
  if (req.method !== "POST") return err("method", 405);
  if (!process.env.OPENAI_API_KEY) return err("nokey", 503);
  let b;
  try {
    b = await req.json();
  } catch {
    return err("badjson");
  }
  if (!CODES.includes(b.code || "") && !await signedIn(req)) return err("code", 403);
  try {
    if (b.mode === "audio") return out({ text: await transcribe(b.audio, b.lang) });
    const L = b.listing && typeof b.listing === "object" ? b.listing : null;
    if (b.mode === "caption") {
      if (!L) return err("empty");
      return out(await writeCaption(L, b.lang));
    }
    if (b.mode === "suggest") {
      if (!L) return err("empty");
      return out(await suggestLines(L, b.lang));
    }
    if (b.mode === "translate") return out(await translateFields(b.fields, b.to));
    const images = Array.isArray(b.images) ? b.images.filter((u) => typeof u === "string" && u.startsWith("data:image/")).slice(0, 5) : [];
    let text = (b.text || "").slice(0, 14e3), imgs = null, source = b.image || images.length ? "shot" : "text";
    if (b.url) {
      const p = await readPage(b.url);
      text = p.text;
      imgs = p.imgs;
      source = "link";
    }
    if (!text && !b.image && !images.length) return err("empty");
    const o = await extract({ text, image: b.image, images, lang: b.lang, imgs, v4: b.v === 4 });
    o.source = source;
    return out(o);
  } catch (e) {
    console.log("read-listing", e.code || "", e.message);
    return err(e.code || (e.status === 401 ? "nokey" : "fail"), e.code === "blocked" ? 422 : e.code === "quota" ? 402 : 500);
  }
}, "default");

// worker.mjs
var worker_default = {
  async fetch(req, env) {
    const p = new URL(req.url).pathname;
    if (p === "/.netlify/functions/read-listing" || p === "/api/read-listing") return read_listing_default(req);
    return env.ASSETS.fetch(req);
  }
};

// ../.npm/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../.npm/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-Oto0Bn/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../.npm/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-Oto0Bn/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
