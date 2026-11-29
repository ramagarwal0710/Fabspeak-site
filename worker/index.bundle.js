// fabspeak.com Worker — static site + live posts from D1 (no PC needed to publish).
//
// Bindings (wrangler.toml):
//   ASSETS  – the static site built by tools/build_site.py
//   SUBS    – KV: newsletter sign-ups, and the image cache for live posts ("img:<slug>")
//   DB      – D1 "fabspeak-posts": rows written by the content skills from any device
//
// Order of precedence: a static page always wins. A live (D1) post is served only
// when the static build has no page for that slug yet, so the PC build can still
// replace it with the full designed page whenever it runs.
const HEADERS = {
 "X-Content-Type-Options": "nosniff",
 "Referrer-Policy": "strict-origin-when-cross-origin",
 "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
 "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
 "X-Frame-Options": "SAMEORIGIN",
 "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
 "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://i.ytimg.com https://*.ytimg.com; media-src 'self'; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; frame-src https://www.youtube-nocookie.com https://www.youtube.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests",
 "Link": "</css/site.712cd446f9.css>; rel=preload; as=style, </fonts/newsreader-500.woff2>; rel=preload; as=font; type=font/woff2; crossorigin, </fonts/sourcesans3-400.woff2>; rel=preload; as=font; type=font/woff2; crossorigin"
};

const HOST = "fabspeak.com";
const CSS = "/css/site.712cd446f9.css"; // keep in step with the build's hashed stylesheet

export default {
  async fetch(request, env, ctx) {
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
    const MOVED = { "/funny": "/laughs", "/funny.html": "/laughs" };
    if (MOVED[url.pathname]) return Response.redirect("https://" + HOST + MOVED[url.pathname], 301);
    if (url.pathname === "/api/subscribe") return subscribe(request, env, url);
    if (url.pathname === "/api/live") return liveIndex(env);
    if (url.pathname.startsWith("/api/")) return json({ ok: false, error: "No such endpoint." }, 404);
    if (url.pathname.startsWith("/live-img/")) return liveImage(env, url.pathname.slice(10));

    const res = await env.ASSETS.fetch(request);
    if (res.status >= 300 && res.status < 400) return res;

    // Static page missing? Try a live post.
    const m = url.pathname.match(/^\/insights\/([a-z0-9-]{3,120})\/?$/);
    if (res.status === 404 && m && env.DB) {
      const post = await getPost(env, m[1]);
      if (post) return withHeaders(new Response(renderPost(post), {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" }
      }));
    }

    // Home and Read pages: add a "Just published" strip of live posts.
    const ct = res.headers.get("content-type") || "";
    if (res.status === 200 && env.DB && ct.includes("text/html") && (url.pathname === "/" || url.pathname === "/read")) {
      const latest = await recentPosts(env, 4);
      if (latest.length) {
        const strip = renderStrip(latest);
        const rewritten = new HTMLRewriter()
          .on("main", { element(el) { el.prepend(strip, { html: true }); } })
          .transform(res);
        return withHeaders(new Response(rewritten.body, rewritten));
      }
    }
    return withHeaders(new Response(res.body, res));
  }
};

function withHeaders(out) {
  for (const k in HEADERS) if (!out.headers.has(k)) out.headers.set(k, HEADERS[k]);
  return out;
}

// ---------------------------------------------------------------- live posts
async function getPost(env, slug) {
  try {
    return await env.DB.prepare("SELECT * FROM posts WHERE slug = ? AND status = 'live'").bind(slug).first();
  } catch (e) { return null; }
}
async function recentPosts(env, n) {
  try {
    const r = await env.DB.prepare(
      "SELECT slug, date, title, dek FROM posts WHERE status = 'live' AND date >= date('now','-21 day') ORDER BY date DESC, created_at DESC LIMIT ?"
    ).bind(n).all();
    return r.results || [];
  } catch (e) { return []; }
}
async function liveIndex(env) {
  return json({ ok: true, posts: env.DB ? await recentPosts(env, 50) : [] });
}

// Images: copied once from the source URL into KV, then served from fabspeak.com
// (the site's CSP only allows images from 'self'). The skill warms this right after
// inserting a post, before the source link expires.
async function liveImage(env, slug) {
  if (!/^[a-z0-9-]{3,120}$/.test(slug)) return new Response("Not found", { status: 404 });
  const key = "img:" + slug;
  const hit = await env.SUBS.getWithMetadata(key, { type: "arrayBuffer" });
  if (hit && hit.value) {
    return new Response(hit.value, { headers: {
      "content-type": (hit.metadata && hit.metadata.type) || "image/png",
      "cache-control": "public, max-age=31536000, immutable" } });
  }
  const post = await getPost(env, slug);
  if (!post || !post.image_src) return new Response("Not found", { status: 404 });
  const src = await fetch(post.image_src);
  if (!src.ok) return new Response("Image not available", { status: 502 });
  const type = src.headers.get("content-type") || "image/png";
  const buf = await src.arrayBuffer();
  if (buf.byteLength < 24 * 1024 * 1024) await env.SUBS.put(key, buf, { metadata: { type } });
  return new Response(buf, { headers: { "content-type": type, "cache-control": "public, max-age=31536000, immutable" } });
}

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const arr = (s) => { try { const v = JSON.parse(s || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
function niceDate(d) {
  const t = new Date(d + "T12:00:00Z");
  return isNaN(t) ? esc(d) : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function renderStrip(posts) {
  const items = posts.map(p =>
    `<li style="margin:6px 0"><a href="/insights/${esc(p.slug)}"><b>${esc(p.title)}</b></a>` +
    `<span style="color:var(--ink-muted)"> · ${niceDate(p.date)}</span></li>`).join("");
  return `<section class="live-strip" aria-label="Just published"><div class="wrap narrow">` +
    `<div class="block soft" style="margin:18px 0"><h2 class="lab">Just published</h2>` +
    `<ul style="list-style:none;padding:0;margin:0">${items}</ul></div></div></section>`;
}

function renderPost(p) {
  const url = `https://${HOST}/insights/${p.slug}`;
  const story = arr(p.story), caveats = arr(p.caveats), sources = arr(p.sources);
  const img = p.image_src ? `/live-img/${p.slug}` : "";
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
${img ? `<meta property="og:image" content="https://${HOST}${img}"><meta name="twitter:image" content="https://${HOST}${img}">` : ""}
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="application/rss+xml" title="FabSpeak" href="/feed.xml">
<link rel="stylesheet" href="${CSS}">
<script>(function(){var s=null;try{s=localStorage.getItem('fabspeak-theme')}catch(e){}document.documentElement.setAttribute('data-theme',s==='dark'?'dark':'light')})();</script>
<script type="application/ld+json">${ld}</script></head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="site"><div class="wrap row"><a class="brand logo" href="/"><img class="mark3d" src="/img/mark-120.png" alt="" width="40" height="40"><span class="wm">Fab<b>Speak</b></span></a>
<nav class="main" aria-label="Primary"><a href="/start">Explore</a><a href="/watch">Watch</a><a href="/read">Read</a><a href="/laughs">Fab Laughs</a><a href="/tips">Tips</a><a href="/quiz">Quiz</a><a href="/motion">Motion</a><a href="/about">About</a><a href="/search">Search</a><a href="/subscribe" class="sub">Subscribe</a></nav>
<div class="mrow"><a class="btn gold small" href="/subscribe">Subscribe</a><details class="mnav"><summary aria-label="Open the menu"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>Menu</summary><nav class="mlinks" aria-label="Menu"><a href="/start">Explore</a><a href="/watch">Watch</a><a href="/read">Read</a><a href="/laughs">Fab Laughs</a><a href="/tips">Tips</a><a href="/about">About</a><a href="/search">Search</a></nav></details></div></div></header>
<main id="main"><section class="insight-head"><div class="wrap narrow"><div class="meta"><span>Read</span>${p.series ? `<span>${esc(p.series)}</span>` : ""}<span>${niceDate(p.date)}</span><span>${mins} min read</span>${p.category ? `<span class="cat-chip">${esc(p.category)}</span>` : ""}</div>
<h1>${esc(p.title)}</h1>${p.dek ? `<p class="dek">${esc(p.dek)}</p>` : ""}</div></section>
<div class="wrap narrow">
${img ? `<figure class="mech"><a href="${img}" target="_blank" rel="noopener" aria-label="Open the picture at full size"><img src="${img}" alt="The picture from the post: ${esc(p.title)}" loading="lazy" width="1400" height="1750"></a><figcaption>The picture from the post.<a class="zoom" href="${img}" target="_blank" rel="noopener">Open full size</a></figcaption></figure>` : ""}
${p.big_value ? `<div class="block gold"><h2 class="lab">The number</h2><div class="bignum">${esc(p.big_value)}</div><p style="color:var(--ink-muted);margin-top:6px">${esc(p.big_label)}</p></div>` : ""}
${story.length ? `<div class="prose" style="margin:30px 0"><h2 class="ah">The story</h2>${story.map(s => `<p>${esc(s)}</p>`).join("")}</div>` : ""}
${p.video_url ? `<div class="block soft"><h2 class="lab">Watch</h2><p><a href="${esc(p.video_url)}" rel="noopener">Watch the video</a></p></div>` : ""}
${caveats.length ? `<div class="block caveat"><h2 class="lab">The honest caveat</h2><ul>${caveats.map(c => `<li>${esc(c)}</li>`).join("")}</ul></div>` : ""}
${p.tip ? `<div class="block soft"><h2 class="lab">Tip</h2><p>${esc(p.tip)}</p></div>` : ""}
${p.question ? `<div class="block soft"><h2 class="lab">Your turn</h2><p class="question">${esc(p.question)}</p><a class="chip" href="https://www.linkedin.com/in/ram-agarwal-20a61058" rel="noopener">Argue with me on LinkedIn</a></div>` : ""}
${sources.length ? `<div class="block soft"><h2 class="lab">Sources</h2><ol class="srcs">${sources.map(s => `<li>${esc(s.text)}${s.url ? ` <a href="${esc(s.url)}" rel="noopener">link</a>` : ""}</li>`).join("")}</ol></div>` : ""}
</div></main>
<footer class="site"><div class="wrap fine">© 2026 FabSpeak. Independent. Every number on this site comes from the piece it belongs to. <a href="/">Home</a> · <a href="/archive">Archive</a> · <a href="/subscribe">Subscribe</a></div></footer>
</body></html>`;
}

// ---------------------------------------------------------------- newsletter (unchanged)
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[a-z]{2,}$/i;
function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}
async function subscribe(request, env, url) {
  if (request.method !== "POST") return json({ ok: false, error: "POST an email address." }, 405);
  const ct = request.headers.get("content-type") || "";
  let email = "", source = "", trap = "";
  let wantsJson = (request.headers.get("accept") || "").includes("application/json");
  try {
    if (ct.includes("application/json")) {
      const b = await request.json(); email = b.email; source = b.source; trap = b.website; wantsJson = true;
    } else {
      const f = await request.formData(); email = f.get("email"); source = f.get("source"); trap = f.get("website");
    }
  } catch (e) { return json({ ok: false, error: "Could not read the form." }, 400); }
  email = String(email || "").trim().toLowerCase();
  source = String(source || "").slice(0, 32);
  trap = String(trap || "");
  const back = (ok, msg) => wantsJson ? json(ok ? { ok: true } : { ok: false, error: msg }, ok ? 200 : 400)
    : Response.redirect(url.origin + "/subscribe?" + (ok ? "ok=1" : "err=1"), 303);
  if (trap) return back(true);
  if (!EMAIL.test(email) || email.length > 254) return back(false, "That does not look like an email address.");
  const ip = request.headers.get("cf-connecting-ip") || "0";
  const rl = "rl:" + ip;
  if (await env.SUBS.get(rl)) return back(false, "One sign-up a minute, please.");
  await env.SUBS.put(rl, "1", { expirationTtl: 60 });
  const key = "sub:" + email;
  if (!await env.SUBS.get(key)) {
    await env.SUBS.put(key, JSON.stringify({
      email, source, at: new Date().toISOString(), country: (request.cf && request.cf.country) || ""
    }));
  }
  return back(true);
}
