// FabSpeak revamp r1 (2026-12-17): page changes applied at the edge, on top of the PC build.
// Every change here is a no-op when the markup it looks for is missing, so a new build can never break.
import CSS_TEXT from "./revamp.css.txt";
import HAIRLINE_TEXT from "./hairline.min.js.txt";

export const REVAMP_VERSION = "r1";
export const CSS_PATH = "/revamp/site-" + REVAMP_VERSION + ".css";
export const JS_PATH = "/revamp/hairline-" + REVAMP_VERSION + ".js";

export function revampAsset(pathname) {
  const long = { "cache-control": "public, max-age=31536000, immutable" };
  if (pathname === CSS_PATH) return new Response(CSS_TEXT, { headers: { "content-type": "text/css; charset=utf-8", ...long } });
  if (pathname === JS_PATH) return new Response(HAIRLINE_TEXT, { headers: { "content-type": "text/javascript; charset=utf-8", ...long } });
  return null;
}

// Old duplicate slugs (v2_, v3_ ...) left by earlier runs: send them to the real piece.
export function duplicateSlugRedirect(pathname) {
  const m = pathname.match(/^\/insights\/v\d+_([a-z0-9-]{3,120})\/?$/);
  return m ? "/insights/" + m[1] : null;
}

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = (s) => String(s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
  .replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const DUP = /(^|\/)insights\/v\d+_/;

function niceDate(d) {
  const t = new Date(d + "T12:00:00Z");
  return isNaN(t) ? esc(d) : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

// "Just published": live posts from the skills that the static build has not caught up with yet.
export function renderFresh(posts) {
  if (!posts || !posts.length) return "";
  const items = posts.map((p) =>
    `<li><a href="/insights/${esc(p.slug)}"><b>${esc(p.title)}</b><span>${niceDate(p.date)}${p.dek ? " · " + esc(p.dek) : ""}</span></a></li>`).join("");
  return `<section class="rv-fresh live-strip" aria-labelledby="rv-fresh-h"><div class="wrap"><div class="sechead"><h2 id="rv-fresh-h">Just published</h2>` +
    `<a href="/archive">Every piece</a></div><ol>${items}</ol></div></section>`;
}

function renderMethod(c) {
  const n = (k, label) => (c[k] ? `<span><b>${esc(c[k])}</b>${label}</span>` : "");
  return `<section class="rv-method" aria-labelledby="rv-method-h"><div class="wrap"><div class="g"><div>` +
    `<h2 id="rv-method-h">How every piece is made</h2>` +
    `<p class="lede">One person, one story a week, and the same three checks before anything goes out.</p><ol>` +
    `<li><b>Start from the source.</b><span>The week's news is read where it was first published, and every source is named on the page.</span></li>` +
    `<li><b>Check every number.</b><span>Each number on this site comes from the piece it belongs to, with the source beside it.</span></li>` +
    `<li><b>Write the caveat.</b><span>The strongest objection goes on the page too. If something is wrong, the correction gets published.</span></li>` +
    `</ol><p class="counts">${n("pieces", "pieces")}${n("tips", "tips for Monday")}${n("explainers", "short MES explainers")}<span><b>0</b>sponsors</span></p></div>` +
    `<div class="fig" data-hairline="slow" role="img" aria-label="A line drawing of crates riding a conveyor belt through a gate"></div>` +
    `</div></div></section><script src="${JS_PATH}" defer></script>`;
}

// Home page: reorder and repair the build's markup. Works on the HTML text; each step is skipped
// when its marker is not found.
export function transformHome(html, fresh) {
  let h = html;

  // a) Fold the "New in Fab Laughs" band into the row under the hero (it fills that row's empty fourth cell).
  const fb = h.match(/<section class="funnyband">([\s\S]*?)<\/section>/);
  if (fb) {
    const href = (fb[1].match(/<a class="ffl" href="([^"]+)"/) || [])[1] || "/laughs";
    const ft = strip((fb[1].match(/<span class="ft">([\s\S]*?)<\/span>/) || [])[1]);
    const go = strip((fb[1].match(/<span class="fgo">([\s\S]*?)<\/span>/) || [])[1]).replace(/\s*→\s*$/, "");
    const parts = ft.split(" · ");
    const title = parts[0] || ft, when = parts.slice(1).join(" · ");
    const cell = `<a href="${esc(href)}"><span class="k">New in Fab Laughs</span><b>${esc(title)}</b><span class="m">${esc([when, go].filter(Boolean).join(" · "))}</span></a>`;
    const nr = h.search(/<nav class="newrow[^"]*"/);
    const close = nr >= 0 ? h.indexOf("</nav>", nr) : -1;
    if (close > 0 && title) {
      const inner = h.slice(nr, close);
      const cells = (inner.match(/<a /g) || []).length;
      if (cells < 4) h = h.slice(0, close) + cell + h.slice(close);
      h = h.replace(fb[0], "");
    }
  }

  // b) Live posts go right under the hero instead of above it.
  const freshHtml = renderFresh(fresh);
  if (freshHtml) {
    const hs = h.indexOf('<section class="hero3');
    const he = hs >= 0 ? h.indexOf("</section>", hs) : -1;
    if (he > 0) h = h.slice(0, he + 10) + freshHtml + h.slice(he + 10);
    else h = h.replace(/<main([^>]*)>/, (m) => m + freshHtml);
  }

  // c) The numbers strip becomes "How every piece is made".
  const st = h.match(/<section class="strip"[^>]*>([\s\S]*?)<\/section>/);
  if (st) {
    const nums = [...st[1].matchAll(/<b[^>]*>([^<]+)<\/b>\s*<span>([^<]+)<\/span>/g)];
    const pick = (re) => { const x = nums.find((m) => re.test(m[2])); return x ? strip(x[1]) : ""; };
    const counts = { pieces: pick(/breakdown|piece/i), tips: pick(/tip/i), explainers: pick(/explainer/i) };
    h = h.replace(st[0], renderMethod(counts));
  }

  // d) Door lists: drop entries that carry the author's name instead of a title (old duplicate runs).
  h = h.replace(/<li>Ram Agarwal<\/li>/g, "");
  return h;
}

// Every HTML page: add the revamp stylesheet, remove duplicate cards and wrong card read times.
export function rewriteAll(res) {
  if (typeof HTMLRewriter === "undefined") return res; // plain Node (tests/worker_harness.mjs): leave the page as built
  const dropDup = { element(el) { const href = el.getAttribute("href") || ""; if (DUP.test(href)) el.remove(); } };
  return new HTMLRewriter()
    .on("head", { element(el) { el.append(`<link rel="stylesheet" href="${CSS_PATH}">`, { html: true }); } })
    .on("time.clock", { element(el) { el.remove(); } })
    .on("a.card", dropDup)
    .on("a.rowi", dropDup)
    .on("li > a", { element(el) { const href = el.getAttribute("href") || ""; if (DUP.test(href)) el.remove(); } })
    .on(".card .meta span", { text(t) { if (/^\s*\d+\s+min read\s*$/.test(t.text)) t.remove(); } })
    .transform(res);
}
