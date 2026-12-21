"""Build the FabSpeak worker with the revamp layer folded in.

Takes the live worker (worker/original-index.js), embeds fs-rv.css and fs-rv.js, serves them at
content-hashed paths under /rv/, and injects one <link> and one <script defer> into every HTML page
with HTMLRewriter. Output: worker/dist-index.js (an ES module, same exports as the original).

Run:  python3 build_worker.py
"""
import hashlib, json, pathlib, re

HERE = pathlib.Path(__file__).parent
src = (HERE / "worker/original-index.js").read_text()
css = (HERE / "fs-rv.css").read_text()
js = (HERE / "fs-rv.js").read_text()

def h(s):
    return hashlib.sha256(s.encode()).hexdigest()[:10]

CSS_PATH = f"/rv/fs-rv.{h(css)}.css"
JS_PATH = f"/rv/fs-rv.{h(js)}.js"
TAG = h(css + js)[:6]  # suffix for HTML ETags so cached pre-revamp pages are not reused

block = f"""
// ── revamp layer (Claude, 2026-12-21) ─────────────────────────────────────
var RV_CSS = {json.dumps(css)};
var RV_JS = {json.dumps(js)};
var RV_CSS_PATH = {json.dumps(CSS_PATH)};
var RV_JS_PATH = {json.dumps(JS_PATH)};
var RV_TAG = {json.dumps("-rv" + TAG)};
function rvAsset(path) {{
  const isCss = path === RV_CSS_PATH;
  const h = new Headers({{
    "content-type": isCss ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8",
    "cache-control": "public, max-age=31536000, immutable"
  }});
  for (const k in headers_default) if (!h.has(k)) h.set(k, headers_default[k]);
  return new Response(isCss ? RV_CSS : RV_JS, {{ status: 200, headers: h }});
}}
function rvRequest(request) {{
  const inm = request.headers.get("if-none-match");
  if (!inm || inm.indexOf(RV_TAG) < 0) return request;
  const hs = new Headers(request.headers);
  hs.set("if-none-match", inm.split(RV_TAG).join(""));
  return new Request(request, {{ headers: hs }});
}}
function rvHtml(out) {{
  const ct = out.headers.get("content-type") || "";
  if (!ct.includes("text/html")) return out;
  const et = out.headers.get("etag");
  if (et) out.headers.set("etag", et.replace(/"$/, RV_TAG + '"'));
  if (out.status !== 200 && out.status !== 404) return out;
  out.headers.delete("content-length");
  return new HTMLRewriter().on("head", {{
    element(el) {{
      el.append('<link rel="stylesheet" href="' + RV_CSS_PATH + '"><script defer src="' + RV_JS_PATH + '"></script>', {{ html: true }});
    }}
  }}).transform(out);
}}
"""

# 1. put the block right before handle()
anchor = "async function handle(request, env, ctx) {"
assert anchor in src
src = src.replace(anchor, block + "\n" + anchor, 1)
# 2. serve the two files before anything reaches the asset store
api = '  if (url.pathname === "/api/subscribe") return subscribe(request, env, url);'
assert api in src
src = src.replace(api, '  if (url.pathname === RV_CSS_PATH || url.pathname === RV_JS_PATH) return rvAsset(url.pathname);\n' + api, 1)
# 3. undo the ETag suffix on the way in
a = "  const res = await env.ASSETS.fetch(request);"
assert a in src
src = src.replace(a, "  const res = await env.ASSETS.fetch(rvRequest(request));", 1)
# 4. rewrite HTML on the way out (also covers 304s, so their ETag matches)
b = "  for (const k in headers_default) if (!out.headers.has(k)) out.headers.set(k, headers_default[k]);\n  return out;"
assert b in src
src = src.replace(b, "  for (const k in headers_default) if (!out.headers.has(k)) out.headers.set(k, headers_default[k]);\n  return rvHtml(out);", 1)
# 5. let the browser fetch the revamp files early
src = src.replace('Link: "</css/', f'Link: "<{CSS_PATH}>; rel=preload; as=style, </css/', 1)

(HERE / "worker/dist-index.js").write_text(src)
print("built", CSS_PATH, JS_PATH, "tag", TAG, "bytes", len(src))
