var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker/headers.json
var headers_default = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Frame-Options": "SAMEORIGIN",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://i.ytimg.com https://*.ytimg.com; media-src 'self'; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; frame-src https://www.youtube-nocookie.com https://www.youtube.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests",
  Link: "</css/site.1958d3c673.css>; rel=preload; as=style, </fonts/newsreader-500.woff2>; rel=preload; as=font; type=font/woff2; crossorigin, </fonts/sourcesans3-400.woff2>; rel=preload; as=font; type=font/woff2; crossorigin"
};

// worker/index.js
var HOST = "fabspeak.com";
var ORIGIN = "https://" + HOST;
var MOVED = {
  "/funny": "/laughs",
  "/funny.html": "/laughs",
  "/read": "/archive",
  "/read.html": "/archive",
  "/insights": "/archive"
};
var FALLBACK_500 = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>FabSpeak is catching its breath</title>
<style>:root{color-scheme:light dark}body{margin:0;font:17px/1.55 Georgia,serif;background:#f6f3ec;color:#1d1c1a}
main{max-width:34rem;margin:0 auto;padding:18vh 22px}h1{font-size:1.6rem;line-height:1.25;margin:0 0 .6em}
a{color:#7a5a12}@media (prefers-color-scheme:dark){body{background:#14130f;color:#ece8de}a{color:#e2b552}}</style>
</head><body><main><h1>Something on our side broke for a moment.</h1>
<p>The page is still there. Please try again in a couple of minutes.</p>
<p><a href="/">Go to the FabSpeak home page</a> &middot; <a href="/archive">Every piece</a></p></main></body></html>`;
var index_default = {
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
  } catch (e) {
  }
  const offHost = url.hostname === "www." + HOST || url.hostname.endsWith(".workers.dev");
  if ((scheme === "http:" || offHost) && (url.hostname === HOST || offHost)) {
    url.protocol = "https:";
    url.hostname = HOST;
    url.port = "";
    return Response.redirect(url.toString(), 301);
  }
  const bare = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  if (Object.prototype.hasOwnProperty.call(MOVED, bare)) {
    return Response.redirect(ORIGIN + MOVED[bare] + url.search, 301);
  }
  if (url.pathname === "/api/subscribe") return subscribe(request, env, url);
  if (url.pathname === "/api/health") return health(request, env, url);
  if (url.pathname.startsWith("/api/")) return json({ ok: false, error: "No such endpoint." }, 404);
  const res = await env.ASSETS.fetch(request);
  if (res.status >= 500) return errorPage(request, env);
  if (res.status >= 300 && res.status < 400) {
    const loc = res.headers.get("location");
    if (!loc) return res;
    let target;
    try {
      target = new URL(loc, url);
    } catch (e) {
      return res;
    }
    if (target.host !== url.host) return res;
    if (!target.search && url.search) target.search = url.search;
    return Response.redirect(target.href, 301);
  }
  const out = new Response(res.body, res);
  for (const k in headers_default) if (!out.headers.has(k)) out.headers.set(k, headers_default[k]);
  return out;
}
__name(handle, "handle");
async function errorPage(request, env) {
  let body = null;
  try {
    const r = await env.ASSETS.fetch(new Request(new URL("/500", request.url).href, { method: "GET" }));
    if (r.status === 200) body = await r.text();
  } catch (e) {
  }
  const h = new Headers({ "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "120" });
  for (const k in headers_default) if (!h.has(k)) h.set(k, headers_default[k]);
  return new Response(request.method === "HEAD" ? null : body || FALLBACK_500, { status: 503, headers: h });
}
__name(errorPage, "errorPage");
var EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[a-z]{2,}$/i;
var MAX_BODY = 2048;
var ALLOWED_ORIGINS = /* @__PURE__ */ new Set([ORIGIN, "https://www." + HOST]);
var RECENT = /* @__PURE__ */ new Map();
var RL_WINDOW_MS = 60 * 1e3;
function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: Object.assign({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }, extra)
  });
}
__name(json, "json");
function originOk(request, url) {
  const ok = /* @__PURE__ */ __name((o2) => ALLOWED_ORIGINS.has(o2) || o2 === url.origin, "ok");
  const o = request.headers.get("origin");
  if (o) return ok(o);
  const ref = request.headers.get("referer");
  if (ref) {
    try {
      return ok(new URL(ref).origin);
    } catch (e) {
      return false;
    }
  }
  return false;
}
__name(originOk, "originOk");
async function readCapped(request, max) {
  const len = Number(request.headers.get("content-length") || "0");
  if (len > max) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let n = 0;
  for (; ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) {
      try {
        await reader.cancel();
      } catch (e) {
      }
      return null;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(n);
  let off = 0;
  for (const c of chunks) {
    all.set(c, off);
    off += c.byteLength;
  }
  return new TextDecoder().decode(all);
}
__name(readCapped, "readCapped");
async function rateLimited(env, ip) {
  const now = Date.now();
  const last = RECENT.get(ip);
  if (last && now - last < RL_WINDOW_MS) return true;
  if (RECENT.size > 5e3) RECENT.clear();
  RECENT.set(ip, now);
  if (env.SUB_RL && typeof env.SUB_RL.limit === "function") {
    try {
      const { success } = await env.SUB_RL.limit({ key: "sub:" + ip });
      return !success;
    } catch (e) {
    }
  }
  return Boolean(await env.SUBS.get("rl:" + ip));
}
__name(rateLimited, "rateLimited");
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
      const b = JSON.parse(raw || "{}");
      email = b.email;
      source = b.source;
      trap = b.website;
      wantsJson = true;
    } else if (ct.includes("multipart/form-data")) {
      const f = await new Response(raw, { headers: { "content-type": ct } }).formData();
      email = f.get("email");
      source = f.get("source");
      trap = f.get("website");
    } else {
      const f = new URLSearchParams(raw);
      email = f.get("email");
      source = f.get("source");
      trap = f.get("website");
    }
  } catch (e) {
    return json({ ok: false, error: "Could not read the form." }, 400);
  }
  email = String(email || "").trim().toLowerCase();
  source = String(source || "").slice(0, 32);
  trap = String(trap || "");
  const back = /* @__PURE__ */ __name((ok, msg, status) => wantsJson ? json(ok ? { ok: true } : { ok: false, error: msg }, ok ? 200 : status || 400, status === 429 ? { "retry-after": "60" } : {}) : Response.redirect(url.origin + "/subscribe?" + (ok ? "ok=1" : "err=1"), 303), "back");
  if (trap) return back(true);
  if (!EMAIL.test(email) || email.length > 254) return back(false, "That does not look like an email address.");
  const ip = request.headers.get("cf-connecting-ip") || "0";
  try {
    if (await rateLimited(env, ip)) return back(false, "One sign-up a minute, please.", 429);
    const key = "sub:" + email;
    if (!await env.SUBS.get(key)) {
      await env.SUBS.put(key, JSON.stringify({
        email,
        source,
        at: (/* @__PURE__ */ new Date()).toISOString(),
        country: request.cf && request.cf.country || ""
      }));
      await env.SUBS.put("rl:" + ip, "1", { expirationTtl: 60 });
    }
  } catch (e) {
    console.error("subscribe storage error", e && (e.stack || e));
    return wantsJson ? json({ ok: false, error: "The list is not reachable right now. Please try again later." }, 503, { "retry-after": "300" }) : Response.redirect(url.origin + "/subscribe?err=1", 303);
  }
  return back(true);
}
__name(subscribe, "subscribe");
var HEALTH_KEY = "health:last";
var STALE_DAYS = 8;
var MIN_HOME_BYTES = 5e3;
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
__name(getAsset, "getAsset");
async function checkSite(env, base = ORIGIN) {
  let deploy = null;
  try {
    const v = await env.SUBS.get("meta:deploy");
    if (v) deploy = JSON.parse(v);
  } catch (e) {
  }
  const home = await getAsset(env, base, "/");
  const feed = await getAsset(env, base, "/feed.xml");
  const latest = deploy && deploy.slug || (home.text.match(/data-latest="([^"]+)"/) || [])[1] || null;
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
  const slim = /* @__PURE__ */ __name((r) => r && { path: r.path, status: r.status, bytes: r.bytes, ms: r.ms, error: r.error }, "slim");
  return {
    at: (/* @__PURE__ */ new Date()).toISOString(),
    state: down ? "down" : degraded ? "degraded" : stale ? "stale" : "ok",
    ok: !down,
    build: stamp,
    buildAgeDays: ageDays === null ? null : Math.round(ageDays * 10) / 10,
    latest,
    deploy,
    problems,
    checks: [slim(home), slim(feed), slim(newest)].filter(Boolean)
  };
}
__name(checkSite, "checkSite");
async function scheduledHealth(env, now = Date.now()) {
  const result = await checkSite(env);
  let prev = null;
  try {
    const v = await env.SUBS.get(HEALTH_KEY);
    if (v) prev = JSON.parse(v);
  } catch (e) {
  }
  const changed = !prev || prev.state !== result.state;
  const old = !prev || !prev.at || now - Date.parse(prev.at) >= 60 * 60 * 1e3;
  if (changed || old) {
    result.since = changed ? result.at : prev.since || prev.at;
    try {
      await env.SUBS.put(HEALTH_KEY, JSON.stringify(result));
    } catch (e) {
      console.error("health write failed", e);
    }
  }
  if (result.state !== "ok") console.warn("fabspeak health:", result.state, result.problems.join("; "));
  return result;
}
__name(scheduledHealth, "scheduledHealth");
async function health(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") return json({ ok: false, error: "GET only." }, 405, { allow: "GET, HEAD" });
  const now = await checkSite(env);
  let last = null;
  try {
    const v = await env.SUBS.get(HEALTH_KEY);
    if (v) last = JSON.parse(v);
  } catch (e) {
  }
  return json({ ...now, lastScheduled: last }, now.ok ? 200 : 503);
}
__name(health, "health");
export {
  index_default as default
};
