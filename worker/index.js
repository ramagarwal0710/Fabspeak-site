// fabspeak.com Worker (revamp r1, 2026-12-17: see revamp.js): static site + newsletter + health check + live posts from D1.
//
// Bindings (wrangler.toml):
//   ASSETS  - the static site built by tools/build_site.py
//   SUBS    - KV: newsletter sign-ups, health:last, meta:deploy, and the live-post image cache ("img:<slug>")
//   DB      - D1 "fabspeak-posts": rows written by the content skills from any device (optional:
//             without it the Worker behaves exactly as before)
//   SUB_RL  - optional Workers Rate Limiting binding
//
// A static page always wins. A live (D1) post is served only when the static build has no page for
// that slug yet, so the PC build still replaces it with the full designed page whenever it runs.
//
// 2026-12-16: merged the D1 live-publishing code into the 2026-11-29 reliability Worker (health check,
// error page, capped sign-up bodies, origin check), so neither deploy path removes the other's features.
import HEADERS from "./headers.json";
import { revampAsset, duplicateSlugRedirect, transformHome, rewriteAll, renderFresh, CSS_PATH } from "./revamp.js";

const HOST = "fabspeak.com";
const ORIGIN = "https://" + HOST;
const MOVED = {
  "/funny": "/laughs",
  "/funny.html": "/laughs",
  "/read": "/archive",
  "/read.html": "/archive",
  "/insights": "/archive"
};
// The build's hashed stylesheet, taken from the preload header so it never goes stale.
const CSS = ((HEADERS.Link || "").match(/<(\/css\/site\.[^>]+\.css)>/) || [])[1] || "/css/site.css";

const FALLBACK_500 = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>FabSpeak is catching its breath</title>
<style>:root{color-scheme:light dark}body{margin:0;font:17px/1.55 Georgia,serif;background:#f6f3ec;color:#1d1c1a}
main{max-width:34rem;margin:0 auto;padding:18vh 22px}h1{font-size:1.6rem;line-height:1.25;margin:0 0 .6em}
a{color:#7a5a12}@media (prefers-color-scheme:dark){body{background:#14130f;color:#ece8de}a{color:#e2b552}}</style>
</head><body><main><h1>Something on our side broke for a moment.</h1>
<p>The page is still there. Please try again in a couple of minutes.</p>
<p><a href="/">Go to the FabSpeak home page</a> &middot; <a href="/archive">Every piece</a></p></main></body></html>`;

export default {
  async fetch(request, env, ctx) {
    try {
      return await handle(request, env, ctx);
    } catch (e) {
      console.error("fabspeak worker error", request.method, request.url, e && (e.stack || e.message || e));
      if (new URL(request.url).pathname.startsWith("/api/")) {
        return json({ ok: false, error: "Something broke on our side. Please try again in a minute." }, 503, { "retry-after": "60" });
      }
      return errorPage(request, env);
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(scheduledHealth(env).catch((e) => console.error("health check failed", e && (e.stack || e))));
  }
};

async function handle(request, env, ctx) {
  const url = new URL(request.url);
  let scheme = url.protocol;
  try {
    const v = JSON.parse(request.headers.get("cf-visitor") || "{}");
    if (v.scheme) scheme = v.scheme + ":";
  } catch (e) {}
  const offHost = url.hostname === "www." + HOST || url.hostname.endsWith(".workers.dev");
  if ((scheme === "http:" || offHost) && (url.hostname === HOST || offHost)) {
    url.protocol = "https:"; url.hostname = HOST; url.port = "";
    return Response.redirect(url.toString(), 301);
  }
  const bare = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  if (Object.prototype.hasOwnProperty.call(MOVED, bare)) {
    return Response.redirect(ORIGIN + MOVED[bare] + url.search, 301);
  }
  if (url.pathname === "/api/subscribe") return subscribe(request, env, url);
  if (url.pathname === "/api/health") return health(request, env, url);
  if (url.pathname === "/api/live") return liveIndex(env);
  if (url.pathname.startsWith("/api/")) return json({ ok: false, error: "No such endpoint." }, 404);
  if (url.pathname.startsWith("/live-img/")) return liveImage(env, url.pathname.slice(10));
  const asset = revampAsset(url.pathname);
  if (asset) return withHeaders(asset);
  const dupTo = duplicateSlugRedirect(url.pathname);
  if (dupTo) return Response.redirect(ORIGIN + dupTo + url.search, 301);

  const res = await env.ASSETS.fetch(request);
  if (res.status >= 500) return errorPage(request, env);
  if (res.status >= 300 && res.status < 400) {
    const loc = res.headers.get("location");
    if (!loc) return res;
    let target;
    try { target = new URL(loc, url); } catch (e) { return res; }
    if (target.host !== url.host) return res;
    if (!target.search && url.search) target.search = url.search;
    return Response.redirect(target.href, 301);
  }

  // Static page missing? Try a live post from D1.
  const m = url.pathname.match(/^\/insights\/([a-z0-9-]{3,120})\/?$/);
  if (res.status === 404 && m && env.DB) {
    const post = await getPost(env, m[1]);
    if (post) {
      return withHeaders(new Response(request.method === "HEAD" ? null : renderPost(post), {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" }
      }));
    }
  }

  // HTML pages: the revamp (revamp.js). Home is reordered; every page gets the revamp stylesheet,
  // loses duplicate cards and wrong read times. Live posts the build has not caught up with are listed
  // under the hero on Home and at the top of Archive.
  const ct = res.headers.get("content-type") || "";
  if (res.status === 200 && ct.includes("text/html") && request.method !== "HEAD") {
    let fresh = [];
    if (env.DB && (bare === "/" || bare === "/archive")) {
      const latest = await recentPosts(env, 6);
      for (const p of latest) {
        if (fresh.length >= 4) break;
        if (!(await hasStaticPage(env, url, p.slug))) fresh.push(p);
      }
    }
    const headers = new Headers(res.headers);
    headers.delete("content-length"); headers.delete("etag");
    let body = res.body;
    if (bare === "/") {
      body = transformHome(await res.text(), fresh);
    } else if (fresh.length && typeof HTMLRewriter !== "undefined") {
      const html = renderFresh(fresh);
      body = new HTMLRewriter().on("main", { element(el) { el.prepend(html, { html: true }); } })
        .transform(new Response(res.body, res)).body;
    }
    const out = rewriteAll(new Response(body, { status: 200, headers }));
    return withHeaders(new Response(out.body, { status: 200, headers }));
  }
  return withHeaders(new Response(res.body, res));
}

function withHeaders(out) {
  for (const k in HEADERS) if (!out.headers.has(k)) out.headers.set(k, HEADERS[k]);
  return out;
}

async function errorPage(request, env) {
  let body = null;
  try {
    const r = await env.ASSETS.fetch(new Request(new URL("/500", request.url).href, { method: "GET" }));
    if (r.status === 200) body = await r.text();
  } catch (e) {}
  const h = new Headers({ "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "120" });
  for (const k in HEADERS) if (!h.has(k)) h.set(k, HEADERS[k]);
  return new Response(request.method === "HEAD" ? null : body || FALLBACK_500, { status: 503, headers: h });
}

// ---------------------------------------------------------------- live posts (D1)
async function getPost(env, slug) {
  try {
    return await env.DB.prepare("SELECT * FROM posts WHERE slug = ? AND status = 'live'").bind(slug).first();
  } catch (e) { console.error("D1 getPost", e && (e.stack || e)); return null; }
}
async function recentPosts(env, n) {
  try {
    const r = await env.DB.prepare(
      "SELECT slug, date, title, dek FROM posts WHERE status = 'live' AND date >= date('now','-21 day') ORDER BY date DESC, created_at DESC LIMIT ?"
    ).bind(n).all();
    return r.results || [];
  } catch (e) { console.error("D1 recentPosts", e && (e.stack || e)); return []; }
}
async function hasStaticPage(env, url, slug) {
  try {
    const r = await env.ASSETS.fetch(new Request(url.origin + "/insights/" + slug, { method: "HEAD" }));
    return r.status === 200 || (r.status >= 300 && r.status < 400);
  } catch (e) { return false; }
}
async function liveIndex(env) {
  return json({ ok: true, posts: env.DB ? await recentPosts(env, 50) : [] });
}

// Images: copied once from the source URL into KV, then served from fabspeak.com
// (the site's CSP only allows images from 'self').
async function liveImage(env, slug) {
  if (!/^[a-z0-9-]{3,120}$/.test(slug)) return new Response("Not found", { status: 404 });
  const key = "img:" + slug;
  const hit = await env.SUBS.getWithMetadata(key, { type: "arrayBuffer" });
  if (hit && hit.value) {
    return new Response(hit.value, { headers: {
      "content-type": (hit.metadata && hit.metadata.type) || "image/png",
      "cache-control": "public, max-age=31536000, immutable" } });
  }
  if (!env.DB) return new Response("Not found", { status: 404 });
  const post = await getPost(env, slug);
  if (!post || !post.image_src || !/^https:\/\//.test(post.image_src)) return new Response("Not found", { status: 404 });
  const src = await fetch(post.image_src);
  if (!src.ok) return new Response("Image not available", { status: 502 });
  const type = src.headers.get("content-type") || "image/png";
  if (!/^image\//.test(type)) return new Response("Image not available", { status: 502 });
  const buf = await src.arrayBuffer();
  if (buf.byteLength < 24 * 1024 * 1024) await env.SUBS.put(key, buf, { metadata: { type } });
  return new Response(buf, { headers: { "content-type": type, "cache-control": "public, max-age=31536000, immutable" } });
}

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const arr = (s) => { try { const v = JSON.parse(s || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const safeUrl = (u) => (/^https:\/\//i.test(String(u || "")) ? String(u) : "");
function niceDate(d) {
  const t = new Date(d + "T12:00:00Z");
  return isNaN(t) ? esc(d) : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function renderPost(p) {
  const url = `${ORIGIN}/insights/${p.slug}`;
  const story = arr(p.story), caveats = arr(p.caveats), sources = arr(p.sources);
  const img = p.image_src ? `/live-img/${p.slug}` : "";
  const video = safeUrl(p.video_url);
  const desc = p.dek || story[0] || "";
  const words = [p.title, p.dek, ...story].join(" ").split(/\s+/).length;
  const mins = Math.max(1, Math.round(words / 220));
  const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: p.title,
    datePublished: p.date, description: desc, author: { "@type": "Person", name: "Ram Agarwal" },
    publisher: { "@type": "Organization", name: "FabSpeak" }, mainEntityOfPage: url }).replace(/</g, "\\u003c");
  return `<!DOCTYPE html><html lang="en" data-theme="light"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#FFFFFF">
<title>${esc(p.title)} — FabSpeak</title><meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:site_name" content="FabSpeak"><meta property="og:type" content="article"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.title)} — FabSpeak"><meta property="og:description" content="${esc(desc)}">
${img ? `<meta property="og:image" content="${ORIGIN}${img}"><meta name="twitter:image" content="${ORIGIN}${img}">` : ""}
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="application/rss+xml" title="FabSpeak" href="/feed.xml">
<link rel="stylesheet" href="${CSS}"><link rel="stylesheet" href="${CSS_PATH}">
<script>(function(){var s=null;try{s=localStorage.getItem('fabspeak-theme')}catch(e){}document.documentElement.setAttribute('data-theme',s==='dark'?'dark':'light')})();</script>
<script type="application/ld+json">${ld}</script></head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="site"><div class="wrap row"><a class="brand logo" href="/"><img class="mark3d" src="/img/mark-120.png" alt="" width="40" height="40"><span class="wm">Fab<b>Speak</b></span></a>
<nav class="main" aria-label="Primary"><a href="/start">Topics</a><a href="/archive">Archive</a><a href="/laughs">Fab Laughs</a><a href="/watch">Watch</a><a href="/about">About</a><a href="/search">Search</a><a href="/subscribe" class="sub">Subscribe</a></nav>
<div class="mrow"><a class="btn gold small" href="/subscribe">Subscribe</a><details class="mnav"><summary aria-label="Open the menu"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>Menu</summary><nav class="mlinks" aria-label="Menu"><a href="/ai">AI on the factory floor</a><a href="/mes">MES &amp; shop-floor systems</a><a href="/semiconductors">Semiconductors</a><a href="/archive">Archive</a><a href="/laughs">Fab Laughs</a><a href="/watch">Watch</a><a href="/tips">Tips</a><a href="/about">About</a><a href="/search">Search</a></nav></details></div></div></header>
<main id="main"><section class="insight-head"><div class="wrap narrow"><div class="meta"><span>Read</span>${p.series ? `<span>${esc(p.series)}</span>` : ""}<span>${niceDate(p.date)}</span><span>${mins} min read</span>${p.category ? `<span class="cat-chip">${esc(p.category)}</span>` : ""}</div>
<h1>${esc(p.title)}</h1>${p.dek ? `<p class="dek">${esc(p.dek)}</p>` : ""}</div></section>
<div class="wrap narrow">
${img ? `<figure class="mech"><a href="${img}" target="_blank" rel="noopener" aria-label="Open the picture at full size"><img src="${img}" onerror="var f=this.closest('figure');if(f)f.remove()" alt="The picture from the post: ${esc(p.title)}" loading="lazy" width="1400" height="1750"></a><figcaption>The picture from the post.<a class="zoom" href="${img}" target="_blank" rel="noopener">Open full size</a></figcaption></figure>` : ""}
${p.big_value ? `<div class="block gold"><h2 class="lab">The number</h2><div class="bignum">${esc(p.big_value)}</div><p style="color:var(--ink-muted);margin-top:6px">${esc(p.big_label)}</p></div>` : ""}
${story.length ? `<div class="prose" style="margin:30px 0"><h2 class="ah">The story</h2>${story.map(s => `<p>${esc(s)}</p>`).join("")}</div>` : ""}
${video ? `<div class="block soft"><h2 class="lab">Watch</h2><p><a href="${esc(video)}" rel="noopener">Watch the video</a></p></div>` : ""}
${caveats.length ? `<div class="block caveat"><h2 class="lab">The honest caveat</h2><ul>${caveats.map(c => `<li>${esc(c)}</li>`).join("")}</ul></div>` : ""}
${p.tip ? `<div class="block soft"><h2 class="lab">Tip</h2><p>${esc(p.tip)}</p></div>` : ""}
${p.question ? `<div class="block soft"><h2 class="lab">Your turn</h2><p class="question">${esc(p.question)}</p><a class="chip" href="https://www.linkedin.com/in/ram-agarwal-20a61058" rel="noopener">Argue with me on LinkedIn</a></div>` : ""}
${sources.length ? `<div class="block soft"><h2 class="lab">Sources</h2><ol class="srcs">${sources.map(s => `<li>${esc(s && s.text)}${s && safeUrl(s.url) ? ` <a href="${esc(s.url)}" rel="noopener">link</a>` : ""}</li>`).join("")}</ol></div>` : ""}
</div></main>
<footer class="site"><div class="wrap fine">© 2026 FabSpeak. Independent. Every number on this site comes from the piece it belongs to. <a href="/">Home</a> · <a href="/archive">Archive</a> · <a href="/subscribe">Subscribe</a></div></footer>
</body></html>`;
}

// ---------------------------------------------------------------- newsletter
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[a-z]{2,}$/i;
const MAX_BODY = 2048;
const ALLOWED_ORIGINS = new Set([ORIGIN, "https://www." + HOST]);
const RECENT = new Map();
const RL_WINDOW_MS = 60 * 1000;

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: Object.assign({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }, extra)
  });
}
function originOk(request, url) {
  const ok = (o2) => ALLOWED_ORIGINS.has(o2) || o2 === url.origin;
  const o = request.headers.get("origin");
  if (o) return ok(o);
  const ref = request.headers.get("referer");
  if (ref) { try { return ok(new URL(ref).origin); } catch (e) { return false; } }
  return false;
}
async function readCapped(request, max) {
  const len = Number(request.headers.get("content-length") || "0");
  if (len > max) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) { try { await reader.cancel(); } catch (e) {} return null; }
    chunks.push(value);
  }
  const all = new Uint8Array(n);
  let off = 0;
  for (const c of chunks) { all.set(c, off); off += c.byteLength; }
  return new TextDecoder().decode(all);
}
async function rateLimited(env, ip) {
  const now = Date.now();
  const last = RECENT.get(ip);
  if (last && now - last < RL_WINDOW_MS) return true;
  if (RECENT.size > 5000) RECENT.clear();
  RECENT.set(ip, now);
  if (env.SUB_RL && typeof env.SUB_RL.limit === "function") {
    try { const { success } = await env.SUB_RL.limit({ key: "sub:" + ip }); return !success; } catch (e) {}
  }
  return Boolean(await env.SUBS.get("rl:" + ip));
}
async function subscribe(request, env, url) {
  if (request.method !== "POST") return json({ ok: false, error: "POST an email address." }, 405, { allow: "POST" });
  const ct = (request.headers.get("content-type") || "").toLowerCase();
  let wantsJson = (request.headers.get("accept") || "").includes("application/json") || ct.includes("application/json");
  if (!originOk(request, url)) return json({ ok: false, error: "Sign up from fabspeak.com." }, 403);
  const raw = await readCapped(request, MAX_BODY);
  if (raw === null) return json({ ok: false, error: "That form is too large." }, 413);
  let email = "", source = "", trap = "";
  try {
    if (ct.includes("application/json")) {
      const b = JSON.parse(raw || "{}"); email = b.email; source = b.source; trap = b.website; wantsJson = true;
    } else if (ct.includes("multipart/form-data")) {
      const f = await new Response(raw, { headers: { "content-type": ct } }).formData();
      email = f.get("email"); source = f.get("source"); trap = f.get("website");
    } else {
      const f = new URLSearchParams(raw);
      email = f.get("email"); source = f.get("source"); trap = f.get("website");
    }
  } catch (e) { return json({ ok: false, error: "Could not read the form." }, 400); }
  email = String(email || "").trim().toLowerCase();
  source = String(source || "").slice(0, 32);
  trap = String(trap || "");
  const back = (ok, msg, status) => wantsJson
    ? json(ok ? { ok: true } : { ok: false, error: msg }, ok ? 200 : status || 400, status === 429 ? { "retry-after": "60" } : {})
    : Response.redirect(url.origin + "/subscribe?" + (ok ? "ok=1" : "err=1"), 303);
  if (trap) return back(true);
  if (!EMAIL.test(email) || email.length > 254) return back(false, "That does not look like an email address.");
  const ip = request.headers.get("cf-connecting-ip") || "0";
  try {
    if (await rateLimited(env, ip)) return back(false, "One sign-up a minute, please.", 429);
    const key = "sub:" + email;
    if (!await env.SUBS.get(key)) {
      await env.SUBS.put(key, JSON.stringify({
        email, source, at: new Date().toISOString(), country: (request.cf && request.cf.country) || ""
      }));
      await env.SUBS.put("rl:" + ip, "1", { expirationTtl: 60 });
    }
  } catch (e) {
    console.error("subscribe storage error", e && (e.stack || e));
    return wantsJson
      ? json({ ok: false, error: "The list is not reachable right now. Please try again later." }, 503, { "retry-after": "300" })
      : Response.redirect(url.origin + "/subscribe?err=1", 303);
  }
  return back(true);
}

// ---------------------------------------------------------------- health check
const HEALTH_KEY = "health:last";
const STALE_DAYS = 8;
const MIN_HOME_BYTES = 5000;
async function getAsset(env, base, path) {
  const t0 = Date.now();
  try {
    const r = await env.ASSETS.fetch(new Request(base + path, { method: "GET" }));
    const text = await r.text();
    return { path, status: r.status, bytes: text.length, ms: Date.now() - t0, text };
  } catch (e) {
    return { path, status: 0, bytes: 0, ms: Date.now() - t0, error: String(e).slice(0, 160), text: "" };
  }
}
async function checkSite(env, base = ORIGIN) {
  let deploy = null;
  try { const v = await env.SUBS.get("meta:deploy"); if (v) deploy = JSON.parse(v); } catch (e) {}
  const home = await getAsset(env, base, "/");
  const feed = await getAsset(env, base, "/feed.xml");
  const latest = (deploy && deploy.slug) || (home.text.match(/data-latest="([^"]+)"/) || [])[1] || null;
  const newest = latest ? await getAsset(env, base, "/insights/" + latest) : null;
  const stamp = (home.text.match(/<meta name="fabspeak:build" content="([^"]+)"/) || [])[1] || null;
  const ageDays = stamp ? (Date.now() - Date.parse(stamp + (/[zZ]|[+-]\d\d:?\d\d$/.test(stamp) ? "" : "Z"))) / 864e5 : null;
  const problems = [];
  if (home.status !== 200) problems.push("home answers " + home.status);
  else if (home.bytes < MIN_HOME_BYTES) problems.push("home is only " + home.bytes + " bytes");
  if (feed.status !== 200) problems.push("feed.xml answers " + feed.status);
  const down = problems.length > 0;
  if (newest && newest.status !== 200) problems.push("newest insight /insights/" + latest + " answers " + newest.status);
  const degraded = !down && newest && newest.status !== 200;
  const stale = ageDays !== null && ageDays > STALE_DAYS;
  if (stale) problems.push("build is " + ageDays.toFixed(1) + " days old (stale after " + STALE_DAYS + ")");
  if (!stamp && home.status === 200) problems.push("home carries no fabspeak:build stamp");
  const slim = (r) => r && { path: r.path, status: r.status, bytes: r.bytes, ms: r.ms, error: r.error };
  return {
    at: new Date().toISOString(),
    state: down ? "down" : degraded ? "degraded" : stale ? "stale" : "ok",
    ok: !down,
    build: stamp,
    buildAgeDays: ageDays === null ? null : Math.round(ageDays * 10) / 10,
    latest,
    deploy,
    live: env.DB ? "d1" : "off",
    problems,
    checks: [slim(home), slim(feed), slim(newest)].filter(Boolean)
  };
}
async function scheduledHealth(env, now = Date.now()) {
  const result = await checkSite(env);
  let prev = null;
  try { const v = await env.SUBS.get(HEALTH_KEY); if (v) prev = JSON.parse(v); } catch (e) {}
  const changed = !prev || prev.state !== result.state;
  const old = !prev || !prev.at || now - Date.parse(prev.at) >= 60 * 60 * 1000;
  if (changed || old) {
    result.since = changed ? result.at : prev.since || prev.at;
    try { await env.SUBS.put(HEALTH_KEY, JSON.stringify(result)); } catch (e) { console.error("health write failed", e); }
  }
  if (result.state !== "ok") console.warn("fabspeak health:", result.state, result.problems.join("; "));
  return result;
}
async function health(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") return json({ ok: false, error: "GET only." }, 405, { allow: "GET, HEAD" });
  const now = await checkSite(env);
  let last = null;
  try { const v = await env.SUBS.get(HEALTH_KEY); if (v) last = JSON.parse(v); } catch (e) {}
  return json({ ...now, lastScheduled: last }, now.ok ? 200 : 503);
}
