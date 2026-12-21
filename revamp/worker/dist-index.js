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
  Link: "</rv/fs-rv.16153e7b16.css>; rel=preload; as=style, </css/site.1958d3c673.css>; rel=preload; as=style, </fonts/newsreader-500.woff2>; rel=preload; as=font; type=font/woff2; crossorigin, </fonts/sourcesans3-400.woff2>; rel=preload; as=font; type=font/woff2; crossorigin"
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

// ── revamp layer (Claude, 2026-12-21) ─────────────────────────────────────
var RV_CSS = "/* FabSpeak revamp layer r2 (Claude, 2026-12-21).\n   Loaded after site.css on every page. Ports ideas from Animmaster (wafer-style dot-matrix background,\n   mono scramble reveal, page transitions), Skiper UI (animated number counter, theme reveal, command menu)\n   and Vengeance UI (border beam, cursor spotlight card, spotlight navbar, stats counter) to plain CSS + JS\n   with no third-party code, inside the site's existing CSP. Every effect is off under reduced motion. */\n\n/* \u2500\u2500 1. Wafer map behind the hero portrait (signature) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.hero3{isolation:isolate;overflow:clip}\n.fx-wafer{position:absolute;z-index:-1;pointer-events:none;left:var(--wx,60%);top:var(--wy,200px);width:var(--ws,560px);aspect-ratio:1;opacity:0;transition:opacity .9s var(--ease-out)}\n.fx-wafer.on{opacity:1}\n.fx-wafer canvas{width:100%;height:100%;display:block}\n@media (max-width:900px){.fx-wafer.on{opacity:.8}}\n\n/* \u2500\u2500 2. The hero number: bigger, ruled, decoded once \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.hero3 .hnum{border-left:3px solid var(--gold-fill);padding:4px 0 4px 14px;margin-top:18px}\n.hero3 .hnum b{font-size:clamp(2.2rem,3.4vw,2.9rem);line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.02em}\n.fx-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\n\n/* \u2500\u2500 3. Receipts strip counts up once \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.strip b{display:inline-block;min-width:2ch}\n\n/* \u2500\u2500 4. Cursor spotlight on cards and doors (fine pointers only) \u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){\n  .card,.door{position:relative}\n  .card::after,.door::after{content:\"\";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .25s ease;\n    background:radial-gradient(420px circle at var(--mx,50%) var(--my,50%),color-mix(in srgb,var(--gold-fill) 14%,transparent),transparent 62%)}\n  .card:hover::after,.door:hover::after{opacity:1}\n  .card::before,.door::before{content:\"\";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .25s ease;z-index:2;\n    padding:1px;border-radius:inherit;\n    background:radial-gradient(260px circle at var(--mx,50%) var(--my,50%),var(--gold-fill),transparent 70%);\n    -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}\n  .card:hover::before,.door:hover::before{opacity:1}\n}\n\n/* \u2500\u2500 5. Sliding indicator under the primary nav \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\nnav.main{position:relative}\nnav.main .fx-ink{position:absolute;left:0;bottom:6px;height:2px;width:0;background:var(--gold-fill);border-radius:2px;pointer-events:none;\n  opacity:0;transform:translateX(0);transition:transform .35s var(--ease-out),width .35s var(--ease-out),opacity .2s ease}\nnav.main.fx-has-ink a[aria-current=\"page\"]{border-bottom-color:transparent}\n\n/* \u2500\u2500 6. Reading progress on articles \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.fx-progress{position:fixed;left:0;top:0;height:3px;width:100%;z-index:60;pointer-events:none;\n  background:var(--gold-fill);transform-origin:0 50%;transform:scaleX(0)}\n.fx-left{position:fixed;right:16px;bottom:16px;z-index:55;font-family:var(--f-mono);font-size:12px;color:var(--ink-muted);\n  background:color-mix(in srgb,var(--bg-deep) 88%,transparent);backdrop-filter:blur(6px);border:1px solid var(--line);border-radius:999px;\n  padding:7px 12px;opacity:0;transform:translateY(8px);transition:opacity .25s ease,transform .25s var(--ease-out);pointer-events:none}\n.fx-left.show{opacity:1;transform:none}\n@media (max-width:700px){.fx-left{display:none}}\n\n/* \u2500\u2500 7. Border beam on the weekly email form \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n@property --fx-a{syntax:\"<angle>\";inherits:false;initial-value:0deg}\n.fx-beam{position:relative;border-radius:10px;padding:18px 18px 14px;margin-top:18px;background:var(--bg-surface)}\n.fx-beam::before{content:\"\";position:absolute;inset:0;border-radius:inherit;padding:1.5px;pointer-events:none;\n  background:conic-gradient(from var(--fx-a),transparent 0 72%,var(--gold-fill) 86%,transparent 100%),linear-gradient(var(--line),var(--line));\n  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}\n.fx-beam.run::before{animation:fx-spin 4.2s linear infinite}\n.fx-beam .bform{margin-top:0}\n@keyframes fx-spin{to{--fx-a:360deg}}\n\n/* \u2500\u2500 8. Quick search (press / or Ctrl K) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.fx-cmd{border:1px solid var(--line);border-radius:14px;padding:0;width:min(640px,calc(100vw - 32px));max-height:min(70vh,560px);\n  background:var(--bg-deep);color:var(--ink);box-shadow:0 30px 80px -30px rgba(0,0,0,.45);margin-top:12vh;overflow:hidden}\n.fx-cmd::backdrop{background:color-mix(in srgb,#000 38%,transparent);backdrop-filter:blur(3px)}\n.fx-cmd[open]{animation:fx-pop .22s var(--ease-out)}\n@keyframes fx-pop{from{opacity:0;transform:translateY(-8px) scale(.985)}}\n.fx-cmd .fx-in{display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--line);padding:0 16px}\n.fx-cmd input{flex:1;border:0;outline:0;background:none;color:var(--ink);font:inherit;font-size:18px;min-height:58px}\n.fx-cmd kbd{font-family:var(--f-mono);font-size:11px;color:var(--ink-faint);border:1px solid var(--line);border-radius:5px;padding:2px 6px}\n.fx-cmd ul{list-style:none;margin:0;padding:6px;overflow:auto;max-height:calc(min(70vh,560px) - 100px)}\n.fx-cmd li a{display:block;padding:10px 12px;border-radius:8px;text-decoration:none;color:var(--ink)}\n.fx-cmd li a .d{display:block;font-size:.86rem;color:var(--ink-faint);margin-top:2px}\n.fx-cmd li a[aria-selected=\"true\"],.fx-cmd li a:hover{background:var(--bg-raised)}\n.fx-cmd li a[aria-selected=\"true\"]{box-shadow:inset 3px 0 0 var(--gold-fill)}\n.fx-cmd .fx-st{padding:10px 18px 12px;font-size:.88rem;color:var(--ink-faint);border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:12px}\n.fx-hint{font-family:var(--f-mono);font-size:10px;border:1px solid var(--line);border-radius:4px;padding:1px 5px;margin-left:6px;color:var(--ink-faint)}\n@media (hover:none){.fx-hint{display:none}}\n\n/* \u2500\u2500 9. Fab Laughs band: one glow, not forever; shorter on phones \u2500\u2500\u2500\u2500\u2500\u2500 */\n.ffl{animation-iteration-count:2}\n@media (max-width:700px){\n  .funnyband{padding-top:10px}\n  .ffl{padding:10px 14px;gap:6px 10px;border-radius:12px}\n  .ffl b{font-size:.95rem}\n  .ffl .ft{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;font-size:.95rem;flex-basis:100%}\n  .hero3{padding-top:28px}\n  .hero3 .hg{margin-top:18px}\n}\n\n/* \u2500\u2500 10. Page-to-page cross-fade and the theme reveal \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n@media (prefers-reduced-motion:no-preference){\n  @view-transition{navigation:auto}\n  ::view-transition-old(root),::view-transition-new(root){animation-duration:.28s}\n  html.fx-vt-theme::view-transition-old(root),html.fx-vt-theme::view-transition-new(root){animation:none;mix-blend-mode:normal}\n  html.fx-vt-theme::view-transition-new(root){z-index:9999}\n}\n\n/* keyboard focus stays obvious on everything new */\n.fx-cmd a:focus-visible{outline:2px solid var(--focus);outline-offset:2px}\n.fx-cmd input,.fx-cmd input:focus,.fx-cmd input:focus-visible{outline:0!important;box-shadow:none!important;border:0!important}\n.fx-cmd .fx-in:focus-within{box-shadow:inset 0 -2px 0 var(--gold-fill)}\n\n@media (prefers-reduced-motion:reduce){\n  .fx-wafer{transition:none}.fx-beam::before{animation:none!important}.fx-progress{display:none}\n}\n@media print{.fx-wafer,.fx-progress,.fx-left,.fx-cmd{display:none!important}}\n\n/* phone header: a search button between Subscribe and Menu */\n.fx-sbtn{display:inline-grid;place-items:center;width:44px;height:44px;border:1px solid var(--line);border-radius:999px;background:none;color:var(--ink);cursor:pointer}\n.fx-sbtn:hover{border-color:var(--gold-fill);color:var(--gold)}\n.fx-sbtn:focus-visible{outline:2px solid var(--focus);outline-offset:2px}\n";
var RV_JS = "/* FabSpeak revamp layer r2 (Claude, 2026-12-21). Plain JS, no dependencies, runs after the page's own script.\n   Each block checks for its own elements and does nothing when they are missing. */\n(function(){\n'use strict';\nvar d=document,root=d.documentElement,W=window;\nvar reduce=W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches;\nvar finePtr=W.matchMedia&&W.matchMedia('(hover:hover) and (pointer:fine)').matches;\nfunction css(v){return getComputedStyle(root).getPropertyValue(v).trim()}\nfunction onReady(f){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',f);else f()}\n\nonReady(function(){\n/* \u2500\u2500 1. Wafer map: a die grid that an inspection sweep crosses every few seconds \u2500\u2500 */\n(function(){\n  var hero=d.querySelector('.hero3');if(!hero||!W.HTMLCanvasElement)return;\n  var box=d.createElement('div');box.className='fx-wafer';box.setAttribute('aria-hidden','true');\n  var cv=d.createElement('canvas');box.appendChild(cv);hero.insertBefore(box,hero.firstChild);\n  var ctx=cv.getContext('2d');if(!ctx)return;\n  var base=d.createElement('canvas'),bctx=base.getContext('2d');\n  var dies=[],S=0,dpr=1,N=21,cell=0,R=0,C=0,col={},running=false,raf=0,last=0,t0=0,done=false,PASSES=2;\n  function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}\n  function colors(){col={line:css('--line')||'#e1e1e1',ink:css('--ink-faint')||'#5f5f5f',gold:css('--gold-fill')||'#F5B301',bad:css('--danger')||'#C4302B',bg:css('--bg-deep')||'#fff'}}\n  function place(){var hp=hero.querySelector('.hp');if(!hp)return;var h=hero.getBoundingClientRect(),r=hp.getBoundingClientRect();\n    var size=Math.round(Math.min(r.width*1.18,680));box.style.setProperty('--ws',size+'px');\n    box.style.setProperty('--wx',Math.round(r.left-h.left+r.width/2-size/2)+'px');box.style.setProperty('--wy',Math.round(Math.min(r.bottom-h.top-size*0.62,h.height-size-18))+'px')}\n  function build(){\n    place();\n    var w=box.clientWidth;if(!w)return false;dpr=Math.min(2,W.devicePixelRatio||1);S=Math.round(w*dpr);\n    cv.width=base.width=S;cv.height=base.height=S;C=S/2;R=S*0.47;cell=(2*R)/N;dies=[];\n    for(var r=0;r<N;r++)for(var c=0;c<N;c++){\n      var x=-R+c*cell,y=-R+r*cell,cx=[x,x+cell],cy=[y,y+cell],ok=true;\n      for(var a=0;a<2;a++)for(var b=0;b<2;b++){if(Math.hypot(cx[a],cy[b])>R*0.965)ok=false}\n      if(ok){var i=dies.length;dies.push({x:C+x,y:C+y,bad:rnd(i)<0.06,ph:rnd(i+99)})}}\n    colors();drawBase();return true}\n  function drawBase(){\n    var g=bctx;g.clearRect(0,0,S,S);\n    g.beginPath();g.arc(C,C,R,0,Math.PI*2);g.lineWidth=1.2*dpr;g.strokeStyle=col.ink;g.globalAlpha=.55;g.stroke();\n    // the notch\n    g.globalAlpha=1;g.fillStyle=col.bg;g.beginPath();g.arc(C,C+R,R*0.035,0,Math.PI*2);g.fill();\n    g.globalAlpha=.55;g.beginPath();g.arc(C,C+R,R*0.035,Math.PI*1.05,Math.PI*1.95);g.stroke();\n    g.globalAlpha=.9;g.lineWidth=1*dpr;g.strokeStyle=col.line;var p=cell*0.1;\n    dies.forEach(function(o){g.strokeRect(o.x+p,o.y+p,cell-2*p,cell-2*p)});g.globalAlpha=1}\n  function frame(ts){\n    raf=0;if(!running)return;\n    if(ts-last<41){raf=requestAnimationFrame(frame);return}last=ts;if(!t0)t0=ts;\n    var period=7000;if(ts-t0>=period*PASSES){stop();done=true;still();return}\n    var u=((ts-t0)%period)/period;        // 0..1 sweep progress\n    var sx=C-R*1.15+u*(R*2.6);                      // sweep x position\n    ctx.clearRect(0,0,S,S);ctx.drawImage(base,0,0);\n    var p=cell*0.14;\n    for(var i=0;i<dies.length;i++){var o=dies[i],mid=o.x+cell/2,dx=sx-mid;\n      if(dx<0)continue;                             // not inspected yet this pass\n      var age=dx/(R*0.9),a;\n      if(o.bad){a=Math.min(.55,.2+age*.6);ctx.fillStyle=col.bad}\n      else{a=Math.max(.07,.6-age*1.4)*(0.75+o.ph*.25);ctx.fillStyle=col.gold}\n      ctx.globalAlpha=a;ctx.fillRect(o.x+p,o.y+p,cell-2*p,cell-2*p)}\n    // the sweep line itself\n    if(sx>C-R&&sx<C+R){var hh=Math.sqrt(Math.max(0,R*R-(sx-C)*(sx-C)));\n      var gr=ctx.createLinearGradient(sx-cell*1.6,0,sx,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,col.gold);\n      ctx.globalAlpha=.35;ctx.fillStyle=gr;ctx.fillRect(sx-cell*1.6,C-hh,cell*1.6,hh*2);\n      ctx.globalAlpha=.9;ctx.fillStyle=col.gold;ctx.fillRect(sx-dpr,C-hh,2*dpr,hh*2)}\n    ctx.globalAlpha=1;raf=requestAnimationFrame(frame)}\n  function still(){ // reduced motion: one finished map, no sweep\n    ctx.clearRect(0,0,S,S);ctx.drawImage(base,0,0);var p=cell*0.14;\n    dies.forEach(function(o){ctx.globalAlpha=o.bad?.35:.1+o.ph*.08;ctx.fillStyle=o.bad?col.bad:col.gold;ctx.fillRect(o.x+p,o.y+p,cell-2*p,cell-2*p)});ctx.globalAlpha=1}\n  function start(){if(running||reduce||done)return;running=true;if(!raf)raf=requestAnimationFrame(frame)}\n  function stop(){running=false;if(raf){cancelAnimationFrame(raf);raf=0}}\n  function init(){if(!build())return;box.classList.add('on');if(reduce||done)still();else start()}\n  var visible=true;\n  if('IntersectionObserver' in W){new IntersectionObserver(function(es){visible=es[0].isIntersecting;visible&&!d.hidden?start():stop()}).observe(hero)}\n  d.addEventListener('visibilitychange',function(){d.hidden?stop():visible&&start()});\n  var rt=0;W.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(build()&&(reduce||done))still()},180)});\n  new MutationObserver(function(){colors();drawBase();if(reduce||done)still()}).observe(root,{attributes:true,attributeFilter:['data-theme']});\n  if('requestIdleCallback' in W)requestIdleCallback(init,{timeout:900});else setTimeout(init,200);\n})();\n\n/* \u2500\u2500 2. Hero number: decodes once, like an instrument settling \u2500\u2500 */\n(function(){\n  var b=d.querySelector('.hero3 .hnum b');if(!b||reduce)return;\n  var fin=b.textContent,chars='0123456789',n=0,steps=16;\n  var sr=d.createElement('span');sr.className='fx-sr';sr.textContent=fin;b.parentNode.insertBefore(sr,b);b.setAttribute('aria-hidden','true');\n  var iv=setInterval(function(){n++;\n    b.textContent=fin.replace(/[0-9]/g,function(ch,i){return n/steps>(i+1)/fin.length?ch:chars[(Math.random()*10)|0]});\n    if(n>=steps){clearInterval(iv);b.textContent=fin;b.removeAttribute('aria-hidden');sr.remove()}},45);\n})();\n\n/* \u2500\u2500 3. Receipts strip: count up once when it scrolls in \u2500\u2500 */\n(function(){\n  var bs=[].slice.call(d.querySelectorAll('.strip b')).filter(function(b){return /^\\d+$/.test(b.textContent.trim())&&!b.dataset.n});\n  if(!bs.length||reduce||!('IntersectionObserver' in W))return;\n  bs=bs.filter(function(b){return b.getBoundingClientRect().top>innerHeight});if(!bs.length)return;\n  bs.forEach(function(b){var n=+b.textContent.trim();b.dataset.fxn=n;b.setAttribute('aria-label',String(n));if(n)b.textContent='0'});\n  var io=new IntersectionObserver(function(es,o){es.forEach(function(e){if(!e.isIntersecting)return;o.unobserve(e.target);\n    var b=e.target,n=+b.dataset.fxn,t0=0;if(!n)return;\n    (function st(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1100);p=1-Math.pow(1-p,3);b.textContent=String(Math.round(n*p));if(p<1)requestAnimationFrame(st)})(performance.now())})},{threshold:.4});\n  bs.forEach(function(b){io.observe(b)});\n})();\n\n/* \u2500\u2500 4. Cursor spotlight on cards and doors \u2500\u2500 */\n(function(){\n  if(!finePtr||reduce)return;\n  d.addEventListener('pointermove',function(e){var el=e.target&&e.target.closest&&e.target.closest('.card,.door');if(!el)return;\n    var r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});\n})();\n\n/* \u2500\u2500 5. Spotlight nav: one gold line that slides to the link you point at \u2500\u2500 */\n(function(){\n  var nav=d.querySelector('nav.main');if(!nav)return;\n  var links=[].slice.call(nav.querySelectorAll('a:not(.sub)'));if(!links.length)return;\n  var here=location.pathname.replace(/\\/+$/,'').replace(/\\.html$/,'')||'/';\n  links.forEach(function(a){var p=new URL(a.href,location.href).pathname.replace(/\\/+$/,'').replace(/\\.html$/,'');\n    if(p&&p!=='/'&&(here===p||here.indexOf(p+'/')===0))a.setAttribute('aria-current','page')});\n  var ink=d.createElement('span');ink.className='fx-ink';ink.setAttribute('aria-hidden','true');nav.appendChild(ink);nav.classList.add('fx-has-ink');\n  function to(a){if(!a){ink.style.opacity='0';return}\n    ink.style.width=(a.offsetWidth-16)+'px';ink.style.transform='translateX('+(a.offsetLeft+8)+'px)';ink.style.opacity='1'}\n  function home(){to(nav.querySelector('a[aria-current=\"page\"]:not(.sub)'))}\n  links.forEach(function(a){a.addEventListener('pointerenter',function(){to(a)});a.addEventListener('focus',function(){to(a)})});\n  nav.addEventListener('pointerleave',home);nav.addEventListener('focusout',function(){setTimeout(function(){if(!nav.contains(d.activeElement))home()},0)});\n  if(reduce)ink.style.transition='none';\n  W.addEventListener('resize',home);home();\n})();\n\n/* \u2500\u2500 6. Reading progress and minutes left, on articles only \u2500\u2500 */\n(function(){\n  if(!d.querySelector('.insight-head'))return;\n  var main=d.getElementById('main');if(!main)return;\n  var end=d.querySelector('.share')||d.querySelector('aside.author')||main;\n  var bar=d.createElement('div');bar.className='fx-progress';bar.setAttribute('aria-hidden','true');d.body.appendChild(bar);\n  var left=d.createElement('div');left.className='fx-left';left.setAttribute('aria-hidden','true');d.body.appendChild(left);\n  var mins=0;d.querySelectorAll('.insight-head .meta span').forEach(function(sp){var m=/^\\s*(\\d+)\\s*min read\\s*$/.exec(sp.textContent);if(m)mins=+m[1]});\n  var pend=false;\n  function upd(){pend=false;var top=main.getBoundingClientRect().top+scrollY,stop=end.getBoundingClientRect().top+scrollY-innerHeight*.6;\n    var p=Math.min(1,Math.max(0,(scrollY-top+80)/Math.max(1,stop-top)));\n    bar.style.transform='scaleX('+p.toFixed(4)+')';\n    if(mins>=2){var m=Math.ceil(mins*(1-p));left.textContent=m<=0?'Done. Thanks for reading':m+' min left';left.classList.toggle('show',p>.06&&p<.999)}}\n  W.addEventListener('scroll',function(){if(!pend){pend=true;requestAnimationFrame(upd)}},{passive:true});\n  W.addEventListener('resize',upd);upd();\n})();\n\n/* \u2500\u2500 7. Border beam around the weekly email form, only while it is on screen \u2500\u2500 */\n(function(){\n  d.querySelectorAll('.brief3 form[data-brief]').forEach(function(f){\n    if(f.parentNode.classList.contains('fx-beam'))return;\n    var w=d.createElement('div');w.className='fx-beam';f.parentNode.insertBefore(w,f);w.appendChild(f);\n    if(reduce||!('IntersectionObserver' in W))return;\n    new IntersectionObserver(function(es){es.forEach(function(e){w.classList.toggle('run',e.isIntersecting)})},{threshold:.3}).observe(w)});\n})();\n\n/* \u2500\u2500 8. Theme switch: the new theme spreads out from the button you pressed \u2500\u2500 */\n(function(){\n  var orig=W.fsTheme;if(typeof orig!=='function')return;\n  var px=innerWidth-60,py=30;\n  d.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('.tswitch');if(b){px=e.clientX;py=e.clientY}},true);\n  d.addEventListener('keydown',function(e){var b=d.activeElement;if(b&&b.classList&&b.classList.contains('tswitch')&&(e.key==='Enter'||e.key===' ')){var r=b.getBoundingClientRect();px=r.left+r.width/2;py=r.top+r.height/2}},true);\n  W.fsTheme=function(){\n    if(reduce||!d.startViewTransition){return orig()}\n    root.classList.add('fx-vt-theme');\n    var t=d.startViewTransition(function(){orig()});\n    t.ready.then(function(){var rr=Math.hypot(Math.max(px,innerWidth-px),Math.max(py,innerHeight-py));\n      root.animate({clipPath:['circle(0px at '+px+'px '+py+'px)','circle('+rr+'px at '+px+'px '+py+'px)']},\n        {duration:520,easing:'cubic-bezier(.23,1,.32,1)',pseudoElement:'::view-transition-new(root)'})}).catch(function(){});\n    t.finished.then(function(){root.classList.remove('fx-vt-theme')},function(){root.classList.remove('fx-vt-theme')})};\n})();\n\n/* \u2500\u2500 9. Quick search: press / or Ctrl K anywhere, results as you type \u2500\u2500 */\n(function(){\n  if(!W.HTMLDialogElement||!W.fetch)return;\n  var onSearchPage=/\\/search(\\.html)?$/.test(location.pathname);\n  var IDX=null,loading=null,dlg,inp,list,st,sel=-1,hits=[];\n  function esc(s){return String(s).replace(/[&<>\"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]})}\n  function load(){if(IDX)return Promise.resolve(IDX);if(loading)return loading;\n    loading=fetch('/search-index.json').then(function(r){return r.json()}).then(function(j){IDX=j;return j});return loading}\n  function make(){\n    dlg=d.createElement('dialog');dlg.className='fx-cmd';dlg.setAttribute('aria-label','Search FabSpeak');\n    dlg.innerHTML='<div class=\"fx-in\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M20 20l-4-4\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>'+\n      '<input type=\"text\" enterkeyhint=\"go\" role=\"combobox\" aria-expanded=\"true\" aria-controls=\"fx-cmd-list\" aria-autocomplete=\"list\" placeholder=\"Search every piece: a company, a term, a number\" autocomplete=\"off\" spellcheck=\"false\"><kbd>Esc</kbd></div>'+\n      '<ul id=\"fx-cmd-list\" role=\"listbox\" aria-label=\"Results\"></ul><div class=\"fx-st\"><span role=\"status\" aria-live=\"polite\"></span><span>Enter opens. Arrow keys move.</span></div>';\n    d.body.appendChild(dlg);inp=dlg.querySelector('input');list=dlg.querySelector('ul');st=dlg.querySelector('[role=status]');\n    inp.addEventListener('input',run);\n    inp.addEventListener('keydown',function(e){\n      if(e.key==='Escape'){e.preventDefault();dlg.close();return}\n      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!hits.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;mark()}\n      else if(e.key==='Enter'){var a=list.querySelectorAll('a')[sel<0?0:sel];if(a){e.preventDefault();location.href=a.href}\n        else if(inp.value.trim()){e.preventDefault();location.href='/search?q='+encodeURIComponent(inp.value.trim())}}});\n    dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});\n  }\n  function mark(){var as=list.querySelectorAll('a');as.forEach(function(a,i){a.setAttribute('aria-selected',i===sel?'true':'false')});\n    if(as[sel]){as[sel].scrollIntoView({block:'nearest'});inp.setAttribute('aria-activedescendant',as[sel].id)}}\n  function run(){\n    var s=(inp.value||'').toLowerCase().trim();sel=-1;\n    if(!s){hits=[];list.innerHTML='';st.textContent=IDX?'Type to search '+IDX.length+' pieces.':'Loading the index\u2026';return}\n    if(!IDX){st.textContent='Loading the index\u2026';load().then(run,function(){st.textContent='Search could not load. Try the archive.'});return}\n    var ws=s.split(/[^a-z0-9$%.+-]+/).filter(Boolean);\n    function hit(x,w){if(!x.w)x.w=x.k.split(/[^a-z0-9$%.+-]+/);for(var i=0;i<x.w.length;i++){var v=x.w[i];if(v===w||(w.length>2&&v.indexOf(w)===0))return true}return false}\n    hits=IDX.filter(function(x){return ws.every(function(w){return hit(x,w)})});\n    hits.forEach(function(x){var tl=x.t.toLowerCase();x.sc=ws.reduce(function(a,w){return a+(tl.indexOf(w)>-1?3:1)},0)});\n    hits.sort(function(a,b){return b.sc-a.sc});hits=hits.slice(0,8);\n    list.innerHTML=hits.map(function(x,i){return '<li role=\"presentation\"><a role=\"option\" id=\"fx-o'+i+'\" aria-selected=\"false\" href=\"/'+esc(x.u)+'\">'+esc(x.t)+'<span class=\"d\">'+esc(x.date||'')+'</span></a></li>'}).join('');\n    st.textContent=hits.length?hits.length+(hits.length===8?'+ results':' result'+(hits.length===1?'':'s')):'Nothing matches. Try a broader word.';\n    if(hits.length){sel=0;mark()}}\n  function open(){if(!dlg)make();load().then(run,function(){});if(!dlg.open)dlg.showModal();inp.select();run()}\n  d.addEventListener('keydown',function(e){\n    var t=e.target,typing=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));\n    if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)){e.preventDefault();open();return}\n    if(e.key==='/'&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!onSearchPage){e.preventDefault();open()}});\n  if(!onSearchPage){var mrow=d.querySelector('header.site .mrow'),mn=mrow&&mrow.querySelector('details.mnav');\n    if(mn){var sb=d.createElement('button');sb.type='button';sb.className='fx-sbtn';sb.setAttribute('aria-label','Search FabSpeak');\n      sb.innerHTML='<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M20 20l-4-4\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>';\n      sb.addEventListener('click',open);mrow.insertBefore(sb,mn)}}\n  if(!onSearchPage&&finePtr){d.querySelectorAll('nav.main a[href$=\"search\"],nav.main a[href$=\"search.html\"]').forEach(function(a){\n    var k=d.createElement('span');k.className='fx-hint';k.textContent='/';k.setAttribute('aria-hidden','true');a.appendChild(k);\n    a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();open()})})}\n})();\n});\n})();\n";
var RV_CSS_PATH = "/rv/fs-rv.16153e7b16.css";
var RV_JS_PATH = "/rv/fs-rv.b8345125bd.js";
var RV_TAG = "-rva96d5f";
function rvAsset(path) {
  const isCss = path === RV_CSS_PATH;
  const h = new Headers({
    "content-type": isCss ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8",
    "cache-control": "public, max-age=31536000, immutable"
  });
  for (const k in headers_default) if (!h.has(k)) h.set(k, headers_default[k]);
  return new Response(isCss ? RV_CSS : RV_JS, { status: 200, headers: h });
}
function rvRequest(request) {
  const inm = request.headers.get("if-none-match");
  if (!inm || inm.indexOf(RV_TAG) < 0) return request;
  const hs = new Headers(request.headers);
  hs.set("if-none-match", inm.split(RV_TAG).join(""));
  return new Request(request, { headers: hs });
}
function rvHtml(out) {
  const ct = out.headers.get("content-type") || "";
  if (!ct.includes("text/html")) return out;
  const et = out.headers.get("etag");
  if (et) out.headers.set("etag", et.replace(/"$/, RV_TAG + '"'));
  if (out.status !== 200 && out.status !== 404) return out;
  out.headers.delete("content-length");
  return new HTMLRewriter().on("head", {
    element(el) {
      el.append('<link rel="stylesheet" href="' + RV_CSS_PATH + '"><script defer src="' + RV_JS_PATH + '"></script>', { html: true });
    }
  }).transform(out);
}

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
  if (url.pathname === RV_CSS_PATH || url.pathname === RV_JS_PATH) return rvAsset(url.pathname);
  if (url.pathname === "/api/subscribe") return subscribe(request, env, url);
  if (url.pathname === "/api/health") return health(request, env, url);
  if (url.pathname.startsWith("/api/")) return json({ ok: false, error: "No such endpoint." }, 404);
  const res = await env.ASSETS.fetch(rvRequest(request));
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
  return rvHtml(out);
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
