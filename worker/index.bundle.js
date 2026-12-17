// worker/headers.json
var headers_default = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()", "Strict-Transport-Security": "max-age=31536000; includeSubDomains", "X-Frame-Options": "SAMEORIGIN", "Cross-Origin-Opener-Policy": "same-origin-allow-popups", "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://i.ytimg.com https://*.ytimg.com; media-src 'self'; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; frame-src https://www.youtube-nocookie.com https://www.youtube.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests", Link: "</css/site.1958d3c673.css>; rel=preload; as=style, </fonts/newsreader-500.woff2>; rel=preload; as=font; type=font/woff2; crossorigin, </fonts/sourcesans3-400.woff2>; rel=preload; as=font; type=font/woff2; crossorigin" };

// worker/revamp.css.txt
var revamp_css_default = `/* FabSpeak revamp r1 (2026-12-17). Served by the Worker at /revamp/site-r1.css after the build's
   stylesheet, so every rule here uses the build's own tokens and wins on order, not on !important.
   Source of each change: the five-role review (Unslop and Hallmark passes). */

/* 1. Calm the chrome: no live clock in the header, no eyebrow line above the hero. */
header.site .clock, .mtheme .clock, .hero3 .mast { display:none }

/* 2. Labels in sentence case. Tracked mono capitals were on 62 selectors; the ones a reader meets
      on every page now read as plain small text. Dates keep the mono face for alignment. */
.meta, .newrow .k, .block .lab, h2.lab, h2.k, .door .pic .n, .hero3 .wk, .cat-chip, .chip,
.brief3 .side .k, .hero3 .sigrow .k, .author .who .k, .share .k, .wside .k, .hubhead .k,
footer.site .fh, .tip .when, .mo .series, .crumbs, .lead-cap, .band .t .k {
  text-transform:none; letter-spacing:.01em }
.newrow .k, .brief3 .side .k, .hero3 .sigrow .k, .block .lab, h2.lab {
  font-family:var(--f-body); font-size:.86rem; font-weight:600; color:var(--ink-muted) }
.meta { font-size:.8rem }

/* 3. Hierarchy: the promise is the page title, so it reads first; the newest story sits one step down. */
.hero3 h1.promise { font-size:clamp(1.9rem,3.6vw,3rem); line-height:1.08; letter-spacing:-.02em;
  color:var(--ink); max-width:22ch; margin:0 0 14px; text-wrap:balance }
.hero3 h1.promise b { font-weight:600 }
.hero3 .aud { max-width:52ch }
.hero3 .hg h2.hook { font-size:clamp(1.6rem,3vw,2.5rem); line-height:1.1; max-width:24ch }
.hero3 .hg { margin-top:clamp(20px,3vw,40px) }

/* 4. Even cards: summaries stop at three lines, so a row of cards ends on one line. */
.card p { display:-webkit-box; -webkit-line-clamp:3; line-clamp:3; -webkit-box-orient:vertical; overflow:hidden }
.card .meta span:empty { display:none }

/* 5. "Just published": a real section in the site's own style, under the hero. */
.rv-fresh { padding:clamp(36px,5vw,56px) 0 8px }
.rv-fresh ol { list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(2,minmax(0,1fr));
  gap:1px; background:var(--line); border:1px solid var(--line) }
.rv-fresh li { background:var(--bg-surface) }
.rv-fresh li a { display:flex; flex-direction:column; gap:6px; padding:16px 18px; text-decoration:none; color:inherit; min-height:44px }
.rv-fresh li a:hover { background:var(--bg-raised) }
.rv-fresh li b { font-family:var(--f-display); font-weight:500; font-size:1.06rem; line-height:1.3; color:var(--ink) }
.rv-fresh li span { font-size:.85rem; color:var(--ink-muted) }
@media (max-width:720px) { .rv-fresh ol { grid-template-columns:1fr } }

/* 6. How every piece is made: the method beside a Hairline conveyor, with the counts underneath. */
.rv-method { padding:clamp(48px,7vw,88px) 0; border-top:1px solid var(--line); border-bottom:1px solid var(--line);
  background:var(--bg-surface) }
.rv-method .g { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:clamp(24px,5vw,64px); align-items:center }
.rv-method h2 { font-family:var(--f-display); font-weight:500; font-size:var(--t-h2); line-height:1.2; margin:0 0 12px; letter-spacing:-.01em }
.rv-method p.lede { color:var(--ink-muted); max-width:46ch; margin:0 0 22px }
.rv-method ol { margin:0 0 26px; padding:0; list-style:none; counter-reset:rv }
.rv-method li { counter-increment:rv; display:grid; grid-template-columns:2.2rem 1fr; gap:4px 10px; padding:12px 0; border-top:1px solid var(--line) }
.rv-method li::before { content:counter(rv); font-family:var(--f-mono); font-size:.9rem; color:var(--gold); grid-row:span 2; padding-top:2px }
.rv-method li b { color:var(--ink); font-weight:600 }
.rv-method li span { color:var(--ink-muted); font-size:.95rem; line-height:1.5 }
.rv-method .counts { display:flex; flex-wrap:wrap; gap:8px 22px; color:var(--ink-muted); font-size:.92rem; margin:0 }
.rv-method .counts b { font-family:var(--f-mono); font-weight:600; color:var(--ink); font-variant-numeric:tabular-nums; margin-right:4px }
.rv-method .fig { aspect-ratio:5/4; width:100%; max-width:520px; justify-self:center;
  --hairline-plate:var(--bg-surface); --hairline-hi:var(--ink); --hairline-edge:var(--ink-muted);
  --hairline-mid:var(--line-strong); --hairline-lo:var(--line); --hairline-stroke:1 }
@media (max-width:820px) { .rv-method .g { grid-template-columns:1fr } .rv-method .fig { max-width:360px; order:-1 } }

/* 7. Live posts published by the skills between PC builds: the hero image hides itself if it cannot load. */
figure.mech img[src^="/live-img/"] { background:var(--bg-raised) }
`;

// worker/hairline.min.js.txt
var hairline_min_js_default = '(()=>{var Gt={plate:"#ffffff",hi:"#232327",edge:"#a4a4ac",mid:"#c3c3c9",lo:"#e0e0e4"},Zt={plate:"#08090a",hi:"#d0d6e0",edge:"#5b5d64",mid:"#3e3e44",lo:"#29292d"},Dn=["plate","hi","edge","mid","lo"],wt=t=>Dn.map(n=>`--hl-${n}:var(--hairline-${n},${t[n]});`).join(""),bn="cubic-bezier(0.5,0,0.1,1)",K=":where([data-hairline]>svg)";function de(t){let n=Object.fromEntries(Dn.map(e=>[e,`light-dark(${Gt[e]},${Zt[e]})`]));return[`:where([data-hairline]){display:block;position:relative;aspect-ratio:5/4;touch-action:pan-y;user-select:none;-webkit-user-select:none;--hl-sw:var(--hairline-stroke,0.9);${wt(Gt)}}`,t?`:where([data-hairline]){${wt(n)}}`:"",`:where(.dark,[data-theme="dark"]) :where([data-hairline]){${wt(Zt)}}`,`:where([data-hairline][data-hairline-theme="light"]){${wt(Gt)}}`,`:where([data-hairline][data-hairline-theme="dark"]){${wt(Zt)}}`,":where([data-hairline]:focus-visible){outline:1.5px solid var(--hl-hi);outline-offset:2px}",`${K}{position:absolute;inset:0;width:100%;height:100%;display:block}`,":where([data-hairline]>[data-hairline-live]){position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}",`${K} :where(path,polygon,ellipse,line){fill:var(--hl-plate);stroke:var(--hl-mid);stroke-width:var(--hl-sw);vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round;transition:stroke 260ms ${bn}}`,`${K} :where(.nf){fill:none}`,`${K} :where(.fo){stroke:none}`,`${K} :where(.sil){stroke:var(--hl-edge)}`,`${K} :where(.hi){stroke:var(--hl-hi)}`,`${K} :where(.lo){stroke:var(--hl-lo)}`,`${K} :where(.dash){stroke-dasharray:1 3}`,`${K} :where(.dot){stroke:none;fill:var(--hl-hi);transition:fill 260ms ${bn}}`,`${K} :where(.dot.m){fill:var(--hl-edge)}`,`${K} :where(.dot.off){fill:var(--hl-lo)}`,`${K} :where(.ghost path){fill:none;stroke:var(--hl-mid)}`].join("")}var xn=new WeakSet;function pe(t){if(xn.has(t))return;xn.add(t);let n=t.nodeType===9?t:t.ownerDocument,e=n.defaultView,r=de(!!e?.CSS?.supports?.("color","light-dark(#000,#fff)"));if(e&&"adoptedStyleSheets"in t)try{let o=new e.CSSStyleSheet;o.replaceSync(r),t.adoptedStyleSheets=[...t.adoptedStyleSheets,o];return}catch{}let s=n.createElement("style");s.setAttribute("data-hairline-style",""),s.textContent=r,(t.nodeType===9?n.head??n.documentElement:t).appendChild(s)}var sn=(t,n,e)=>Math.max(n,Math.min(e,t));var $n=t=>t*Math.PI/180,_=t=>Math.round(t*100)/100,q=t=>"M"+t.map(n=>_(n[0])+" "+_(n[1])).join("L")+"Z",Jt=(t,n)=>`M${_(t[0])} ${_(t[1])}L${_(n[0])} ${_(n[1])}`,an=t=>t.length<2?"":"M"+t.map(n=>_(n[0])+" "+_(n[1])).join("L"),cn=(t,n,e)=>({az:$n(t),k:n,S:e,ox:0,oy:0});function Ft(t){let n=Math.cos(t.az),e=Math.sin(t.az),r=Math.sqrt(1-t.k*t.k);return(s,o,i)=>{let c=s*n-o*e,h=s*e+o*n;return[t.ox+t.S*c,t.oy+t.S*(h*t.k-i*r)]}}function Fn(t,n,e,r){let s=Math.cos(t.az),o=Math.sin(t.az),i=Math.sqrt(1-t.k*t.k),c=(n-t.ox)/t.S,h=((e-t.oy)/t.S+r*i)/t.k;return[c*s+h*o,-c*o+h*s]}function ln(t,n,e,r){t.ox=0,t.oy=0;let s=Ft(t),o=1e9,i=-1e9,c=1e9,h=-1e9;for(let M of n){let d=s(M[0],M[1],M[2]);o=Math.min(o,d[0]),i=Math.max(i,d[0]),c=Math.min(c,d[1]),h=Math.max(h,d[1])}t.ox=e-(o+i)/2,t.oy=r-(c+h)/2}function D(t,n,e,r,s,o=4){s=Math.max(0,Math.min(s,(e-t)/2,(r-n)/2));let i=[];for(let[c,h,M]of[[e-s,r-s,0],[t+s,r-s,90],[t+s,n+s,180],[e-s,n+s,270]])for(let d=0;d<=o;d++){let m=$n(M+90*d/o),x=Math.cos(m),b=Math.sin(m);i.push({u:c+s*x,v:h+s*b,nu:x,nv:b})}return i}function wn(t,n=96){let e=[];for(let r=0;r<n;r++){let s=r/n*Math.PI*2,o=Math.cos(s),i=Math.sin(s);e.push({u:t*o,v:t*i,nu:o,nv:i})}return e}function fn(t){let n=t.slice().sort((o,i)=>o[0]-i[0]||o[1]-i[1]),e=(o,i,c)=>(i[0]-o[0])*(c[1]-o[1])-(i[1]-o[1])*(c[0]-o[0]),r=[],s=[];for(let o of n){for(;r.length>1&&e(r[r.length-2],r[r.length-1],o)<=0;)r.pop();r.push(o)}for(let o=n.length-1;o>=0;o--){let i=n[o];for(;s.length>1&&e(s[s.length-2],s[s.length-1],i)<=0;)s.pop();s.push(i)}return r.pop(),s.pop(),r.concat(s)}var Yt=(t,n,e)=>n.map(r=>t(r.u,r.v,e)),Wn=t=>{let n=Math.sin(t.az),e=Math.cos(t.az);return r=>r.nu*n+r.nv*e>=-1e-6};function _n(t,n){let e=t.length,r=-1;for(let o=0;o<e;o++)if(n(t[o])&&!n(t[(o+e-1)%e])){r=o;break}if(r<0)return n(t[0])?t.slice():[];let s=[];for(let o=0;o<e&&n(t[(r+o)%e]);o++)s.push(t[(r+o)%e]);return s}function Ct(t,n,e,r,s,o){return{sil:q(fn(Yt(t,e,o).concat(Yt(t,e,s)))),crease:r?an(Yt(t,_n(r,n),o)):""}}var Rt=(t,n,e,r,s,o)=>[D(t,n,e,r,s),D(t+o,n+o,e-o,r-o,Math.max(.3,s-o))];function un(t,n,e=4){let r=t.length,s=[];for(let o=0;o<r;o++){let i=t[(o+r-1)%r],c=t[o],h=t[(o+1)%r],M=Math.hypot(i[0]-c[0],i[1]-c[1]),d=Math.hypot(h[0]-c[0],h[1]-c[1]),m=Math.min(n[o],M/2,d/2),x=[c[0]+(i[0]-c[0])/M*m,c[1]+(i[1]-c[1])/M*m],b=[c[0]+(h[0]-c[0])/d*m,c[1]+(h[1]-c[1])/d*m];for(let w=0;w<=e;w++){let A=w/e,k=1-A;s.push([k*k*x[0]+2*k*A*c[0]+A*A*b[0],k*k*x[1]+2*k*A*c[1]+A*A*b[1]])}}return s}var Nt=!1,Xn=t=>{Nt=t},Qt=()=>Nt;function qt(t,n={}){return{x:t,v:0,t,k:n.k??100,c:n.c??18,m:n.m??1,eps:n.eps??.01}}function tn(t,n){if(Nt)return t.x=t.t,t.v=0,!1;let e=Math.max(1,Math.ceil(n*240)),r=n/e;for(let s=0;s<e;s++){let o=(-t.k*(t.x-t.t)-t.c*t.v)/t.m;t.v+=o*r,t.x+=t.v*r}return Math.abs(t.x-t.t)<t.eps&&Math.abs(t.v)<t.eps*10?(t.x=t.t,t.v=0,!1):!0}function ve(t,n,e,r){let s=3*t,o=3*(e-t)-s,i=1-s-o,c=3*n,h=3*(r-n)-c,M=1-c-h,d=b=>((i*b+o)*b+s)*b,m=b=>((M*b+h)*b+c)*b,x=b=>(3*i*b+2*o)*b+s;return b=>{if(b<=0)return 0;if(b>=1)return 1;let w=b;for(let A=0;A<8;A++){let k=d(w)-b;if(Math.abs(k)<1e-5)break;let B=x(w);if(Math.abs(B)<1e-6)break;w-=k/B}if(!(w>=0&&w<=1)||Math.abs(d(w)-b)>1e-4){let A=0,k=1;w=b;for(let B=0;B<24;B++)d(w)<b?A=w:k=w,w=(A+k)/2}return m(w)}}var Gn=ve(.32,.72,0,1),me=(t,n=700)=>({from:t,to:t,t0:-1e9,dur:n}),Zn=(t,n)=>{let e=sn((n-t.t0)/t.dur,0,1);return t.from+(t.to-t.from)*(Nt?1:Gn(e))},ge=(t,n,e,r)=>{t.to!==n&&(t.from=Zn(t,e),t.to=n,t.t0=e+r)},Me=(t,n)=>Nt||n>=t.t0+t.dur,be="http://www.w3.org/2000/svg";function $(t,n,e){let r=document.createElementNS(be,t);if(n)for(let s in n)r.setAttribute(s,String(n[s]));return e&&e.appendChild(r),r}function tt(t){let n=$("g",{},t);return{g:n,sil:$("path",{class:"sil"},n),cr:$("path",{class:"nf lo"},n)}}var nt=(t,n)=>{t.sil.setAttribute("d",n.sil),t.cr.setAttribute("d",n.crease)},xe=(t,n,e,r)=>$("ellipse",{rx:_(e*n.S),ry:_(e*n.S*n.k),class:r},t),nn=(t,n)=>{t.setAttribute("cx",String(_(n[0]))),t.setAttribute("cy",String(_(n[1])))};var vt=[],Et=new Map,mt=0,en=0,bt=null,gt=null;function Yn(){let t=performance.now(),n=Math.min(.05,Math.max(0,(t-en)/1e3));en=t;let e=!1;for(let r of vt.slice())if(r.vis&&r.awake){try{r.awake=!!r.tick(n,t)}catch(s){r.awake=!1,setTimeout(()=>{throw s})}e=e||r.awake}mt=e?requestAnimationFrame(Yn):0}function $t(t){t.awake=!0,mt||(en=performance.now(),mt=requestAnimationFrame(Yn))}var Kn=()=>{Xn(!!gt?.matches),vt.forEach($t)};function we(){bt||(bt=new IntersectionObserver(t=>{for(let n of t){let e=Et.get(n.target);if(e)for(let r of e)r.vis=n.isIntersecting,r.vis&&$t(r)}},{rootMargin:"80px"}),gt=matchMedia("(prefers-reduced-motion: reduce)"),Xn(gt.matches),gt.addEventListener("change",Kn))}function ye(){mt&&cancelAnimationFrame(mt),mt=0,bt?.disconnect(),bt=null,gt?.removeEventListener("change",Kn),gt=null}function Wt(t,n){we();let e={stage:t,tick:n,vis:!1,awake:!0};vt.push(e);let r=Et.get(t);if(r){for(let o of r)e.vis=o.vis;r.add(e),e.vis&&$t(e)}else Et.set(t,new Set([e])),bt.observe(t);n(0,performance.now());let s=!1;return{wake:()=>{s||$t(e)},unregister:()=>{if(s)return;s=!0,vt=vt.filter(i=>i!==e);let o=Et.get(t);o&&(o.delete(e),o.size||(Et.delete(t),bt?.unobserve(t))),vt.length||ye()}}}var Pt=new WeakMap,Mt=new WeakMap;function hn(t,n){Pt.set(t,n);let e=0,r=c=>{let h=t.getBoundingClientRect();return[(c.clientX-h.left)/h.width*400,(c.clientY-h.top)/h.height*320]},s=c=>{clearTimeout(e),Mt.get(t)?.hold(),n.move(r(c),c)},o=c=>{clearTimeout(e),Mt.get(t)?.hold(),c.pointerType!=="mouse"&&t.releasePointerCapture?.(c.pointerId),n.down?n.down(r(c),c):n.move(r(c),c)},i=c=>{clearTimeout(e),e=window.setTimeout(()=>{n.leave(c),Mt.get(t)?.release()},c.pointerType==="mouse"?0:1400)};return t.addEventListener("pointermove",s),t.addEventListener("pointerdown",o),t.addEventListener("pointerleave",i),()=>{clearTimeout(e),Pt.get(t)===n&&Pt.delete(t),t.removeEventListener("pointermove",s),t.removeEventListener("pointerdown",o),t.removeEventListener("pointerleave",i)}}var yn=[[128,150],[200,118],[272,150],[200,206],null],Kt=900,ke=1200,Ae=1800,kn=1200,Ee=450,An={pointerType:"ghost"},Te=0;function Se([t,n]){let e=t-200,r=n-160;if(!e&&!r)return[200,320];let s=Math.min(e?(e>0?200:-200)/e:1/0,r?(r>0?160:-160)/r:1/0);return[200+e*s,160+r*s]}function En(t,n,e){let r=0,s=kn+Ee*(Te++%4),o=-1,i=null,c=[200,320],h=!1,M=t.contains(t.ownerDocument.activeElement),d=!1,m=()=>{i=null,o=-1,Pt.get(t)?.leave(An)},x=y=>{if(h||M||!n.length)return!1;if(Qt())return i&&m(),!1;if(s>0)return s-=y*1e3,!0;let C=n[r];if(C===null)return i&&m(),e?.(r),r=(r+1)%n.length,s=Ae,!0;let z=Pt.get(t);if(!z)return!0;o<0&&(c=i??Se(C),o=0),o=Math.min(Kt,o+y*1e3);let F=Gn(o/Kt);return i=[c[0]+(C[0]-c[0])*F,c[1]+(C[1]-c[1])*F],z.move(i,An),o<Kt||(e?.(r),r=(r+1)%n.length,o=-1,s=ke),!0},b=()=>{i=null,o=-1},w=()=>{h||M||(r=0,o=-1,s=kn,E.wake())},A={hold:()=>{h=!0,b()},release:()=>{h&&(h=!1,w())}},k=()=>{M=!0,b()},B=y=>{M&&!t.contains(y.relatedTarget)&&(M=!1,w())};t.addEventListener("focusin",k),t.addEventListener("focusout",B),Mt.set(t,A);let E=Wt(t,x);return{stop:()=>{d||(d=!0,E.unregister(),t.removeEventListener("focusin",k),t.removeEventListener("focusout",B),Mt.get(t)===A&&Mt.delete(t),i&&m())}}}function dn(){let t=[];return{add:n=>{t.push(n)},on:(n,e,r,s)=>{let o=r;n.addEventListener(e,o,s),t.push(()=>n.removeEventListener(e,o,s))},dispose:()=>{let n=t;t=[];for(let e=n.length-1;e>=0;e--)n[e]()}}}var Un={riffle:[0,40,90],terrain:[1.5,3,5],exploded:[12,28,40],phosphor:[150,520,1500],slow:[.6,.2,.05],turntable:[200,650,1500],keyboard:[1,2,3.5],elevator:[40,100,220],phone:[16,28,40],laptop:[100,125,150],terminal:[1,2,3.5],cabinet:[1.5,3,5],branches:[1,3,6],vault:[250,600,1500],lockers:[55,90,120],padlock:[45,90,100],patch:[1,2.5,5],dish:[30,50,70],router:[.5,1.5,3],loupe:[1.3,1.8,2.6],sieve:[6,14,24],rail:[1,2,3.5],plug:[.35,.6,.9],query:[20,40,55],drawer:[12,22,34],basket:[8,16,28],plot:[3,6,12],hub:[10,16,24],relay:[40,120,220],settle:[90,120,150],format:[9,12,14],rebuild:[8,14,20],stack:[22,34,46]},Ce=.5;function Re(t){let n=typeof t=="string"&&t.trim()!==""?Number(t):t;return typeof n!="number"||!Number.isFinite(n)?Ce:Math.min(1,Math.max(0,n))}function Tn(t,n){let[e,r,s]=Un[t],o=Re(n),i=o<=.5?e+o/.5*(r-e):r+(o-.5)/.5*(s-r);return Math.round(i*1e3)/1e3}var Pe="http://www.w3.org/2000/svg",zt=new WeakMap,Be=t=>{typeof reportError=="function"?reportError(t):setTimeout(()=>{throw t})};function pn(t,n,e){if(typeof document>"u")throw new Error(`hairline: ${t.id}() needs a DOM. Call it in the browser, once the element exists: in an effect, in onMount, or in a script after the element.`);if(!n||n.nodeType!==1)throw new TypeError(`hairline: ${t.id}() takes an element as its first argument, and got ${n===null?"null":typeof n}.`);zt.get(n)?.();let r={...e},s=n.ownerDocument,o=n.getRootNode();pe(o.nodeType===9||"host"in o?o:s);let i=new Set,c=(E,y)=>{!i.has(E)&&n.hasAttribute(E)||(y===null?(n.removeAttribute(E),i.delete(E)):(n.setAttribute(E,y),i.add(E)))},h=()=>{c("data-hairline-theme",r.theme==="light"||r.theme==="dark"?r.theme:null),c("aria-label",n.hasAttribute("aria-labelledby")?null:typeof r.label=="string"?r.label:t.label)};c("data-hairline",t.id),c("role",t.focusable?"group":"img"),t.focusable&&c("tabindex","0"),h();let M=s.createElementNS(Pe,"svg");M.setAttribute("viewBox","0 0 400 320"),M.setAttribute("aria-hidden","true"),n.appendChild(M);let d=null;t.focusable&&(d=s.createElement("span"),d.setAttribute("data-hairline-live",""),d.setAttribute("aria-live","polite"),n.appendChild(d));let m=null,x=null,b={get textContent(){return m},set textContent(E){let y=E??"";if(y===m)return;m=y,d&&d.textContent!==y&&(!x||y===t.rest||n.matches(":hover, :focus-within"))&&(d.textContent=y);let C=r.onRead;if(typeof C=="function")try{C(y)}catch(z){Be(z)}}},w=Tn(t.id,r.intensity);x=r.play===!0?En(n,t.tour??yn):null;let A;try{A=t.engine({stage:n,svg:M,read:b},w)}catch(E){throw x?.stop(),E}m===null&&(b.textContent=t.rest);let k=!1,B=()=>{if(!k){k=!0,zt.get(n)===B&&zt.delete(n),x?.stop(),x=null,A.destroy(),M.remove(),d?.remove();for(let E of i)n.removeAttribute(E);i.clear()}};return zt.set(n,B),{update(E){if(k||!E)return;let y=r,C=E;for(let W in C)C[W]===void 0?delete y[W]:y[W]=C[W];let z=Tn(t.id,r.intensity);z!==w&&(w=z,A.set(z));let F=r.play===!0;F!==!!x&&(x?.stop(),x=F?En(n,t.tour??yn):null),h()},destroy:B}}var Sn=30;var Cn=9;var Kr=[[-Cn,Sn],[Cn,Sn]];var Ne=30,Le=58;var Ie=2.6;var ze=2.4;var He=6;var Ur=7*Ne+15;var Vr=Le+14;var Jr=Ie+ze+He;var Tt=12,St=10.4,U=9.6,Y=84,J=4,Ht=2,j=44,at=26,yt=-10,ct=Y+10,Ut=6,ot=11,rn=ot+(Tt-1)*St+U,ut=rn+6,Vt=[0,0,.2,0,0,.3,.58,.26,0,0,.13,0],Rn=6,je=t=>t>=1?0:(1-t)*(1-t),Oe=t=>.375*t.nu+.307*t.nv>0;function Pn(t,n,e,r,s){let o=(i,c)=>i.map(h=>t(h.u,c,h.v));return{sil:q(fn(o(n,r).concat(o(n,s)))),crease:e?an(o(_n(e,Oe),s)):""}}var De=({stage:t,svg:n,read:e},r)=>{let s=dn(),o=cn(45,.5,1.5),i=j+Ht+at;ln(o,[[yt,0,0],[ct,0,ut],[ct,j,0],[yt,0,ut],[-J,i,ot],[-J,i,rn],[Y+J,i,ot]],200,166);let c=Ft(o),h=Wn(o),M=r,d=null,m=null,x=$("g",{},n),[b,w]=Rt(yt+3,3,ct-3,j-3,3,1.2);nt(tt(x),Ct(c,h,b,w,0,Ut));let[A,k]=Rt(yt,0,ct,j,3.5,1.6);nt(tt(x),Ct(c,h,A,k,Ut,ut));let B=l=>l.map(u=>c(u.u,j,u.v)),E=l=>l.map(u=>c(ct,u.u,u.v));$("path",{d:q(B(D(-7.6,ot-2.2,Y+7.6,rn+2.2,2,4)))+q(E(D(5,Ut+7,j-5,ut-7,3,4))),class:"lo nf"},x);for(let l=0;l<Tt;l++)for(let u of[-5.8,Y+5.8])nn($("circle",{r:.75,class:"dot off"},x),c(u,j,ot+l*St+U/2));let y=[];for(let l=0;l<Tt;l++){let u=ot+l*St,p=$("g",{},x);y.push({i:l,z:u,body:D(0,u+.4,Y,u+U-.4,1.6,4),face:D(-J,u,Y+J,u+U,2,4),faceIn:D(-J+.8,u+.8,Y+J-.8,u+U-.8,1.2,4),chassis:tt(p),plate:tt(p),marks:$("path",{class:"lo nf"},p),lamp:$("circle",{r:1.1,class:"dot off"},p),sp:qt(at*Vt[l],{eps:.02}),drawn:NaN})}function C(l,u){let p=l.z,S=T=>q(T.map(O=>c(O.u,u,O.v))),P=S(D(-3.4,p+2,-1.2,p+U-2,1,3))+S(D(Y+1.2,p+2,Y+3.4,p+U-2,1,3));for(let T=0;T<4;T++)P+=S(D(4+T*10.6,p+2,13.8+T*10.6,p+U-2,1,3));for(let T=0;T<8;T++)P+=Jt(c(50+T*2.6,u,p+2.5),c(50+T*2.6,u,p+U-2.5));return P}function z(l){let u=l.sp.x;if(u===l.drawn)return;l.drawn=u;let p=j+u+Ht,S=l.z+U/2,P=Pn(c,l.body,null,j,j+u+.5);nt(l.chassis,{sil:P.sil,crease:Jt(c(Y,j,S),c(Y,j+u,S))}),nt(l.plate,Pn(c,l.face,l.faceIn,j+u,p)),l.marks.setAttribute("d",C(l,p)),nn(l.lamp,c(Y-5,p,S))}function F(l){l!==m&&(m&&(m.plate.sil.classList.remove("hi"),m.lamp.setAttribute("class","dot off")),m=l,m.plate.sil.classList.add("hi"),m.lamp.setAttribute("class","dot"))}let W=Wt(t,l=>{let u=!1;for(let p of y)tn(p.sp,l)&&(u=!0),z(p);return u});s.add(W.unregister);let R=c(0,0,0),N=[c(1,0,0),c(0,1,0),c(0,0,1)].map(l=>[l[0]-R[0],l[1]-R[1]]);function H(l,u,p){let[S,P]=[0,1,2].filter(L=>L!==u),T=N[S],O=N[P],a=l[0]-R[0]-p*N[u][0],f=l[1]-R[1]-p*N[u][1],g=T[0]*O[1]-T[1]*O[0],v=[0,0,0];return v[u]=p,v[S]=(a*O[1]-f*O[0])/g,v[P]=(T[0]*f-T[1]*a)/g,v}function V(l){for(let P=Tt-1;P>=0;P--){let T=H(l,1,j+Ht+at*Vt[P]),O=(T[2]-ot-U/2)/St;if(T[0]>=-J&&T[0]<=Y+J&&Math.abs(O-P)<=.5)return O}let u=H(l,1,j+Ht),p=H(l,0,ct),S=null;return u[0]>=yt-at-4&&u[0]<=ct&&u[2]>=-at*.8&&u[2]<=ut?S=u[2]:p[1]>=0&&p[1]<=j&&p[2]>=0&&p[2]<=ut+4&&(S=p[2]),S===null?null:sn((S-ot-U/2)/St,0,Tt-1)}function X(){if(d===null){for(let l of y)l.sp.t=at*Vt[l.i];F(y[Rn]),e.textContent="rest"}else{for(let u of y)u.sp.t=at*je(Math.max(0,Math.abs(u.i-d)-.5)/M);let l=Math.round(d);F(y[l]),e.textContent="blade "+(l+1)}W.wake()}return F(y[Rn]),s.add(hn(t,{move:l=>{d=V(l),X()},leave:()=>{d=null,X()}})),s.add(()=>n.replaceChildren()),{set:l=>{M=l,d!==null&&X()},destroy:s.dispose}},Bn=26,$e=17;var Qr=Bn*Bn/(4*$e);var Fe=3;var We=5,Vn=3,_e=26;var Xe=We+Vn,qr=Xe+Fe*_e+Vn;var Ge=34,Jn=36,Ze=25;var Ye=3*Jn+Ze+7;var Ke=16.5,Nn=[-8,11,-2,23];var to=un([[-16,-2],[33,-2],[33,-56],[76,-56],[76,38],[-16,38]],[3,2,4,6,6,6]),no=un([[33,-56],[72,-56],[72,-6],[43,-6],[43,34],[33,34]],[4,4,4,3,3,3]),Qn=(Nn[0]+Nn[2])/2,Ln=(Ke-Qn)/2,eo=[Qn+Ln,Ge/2,Ye+3+Ln+2],ro=1.5*Jn-4;var Ue=12,Ve=5.5;var oo=9*Ue+Ve+8,Je=[[0,56,.3,-8,-2,0],[1,40,.75,8,-1.9,0],[1,58,.3,-8,-.8,0],[2,74,1,-8,-1.9,0],[2,48,1,8,1.3,0],[1,34,.3,8,2,0],[1,66,1,-8,-2,0],[2,52,1,-8,-.8,0],[1,30,.45,8,2,0],[0,22,1,-8,1.6,0]],so=Je.length;var jt=t=>t.split(" ").map(n=>[1,"key "+n]),ao=[[[1,"esc"],...jt("1 2 3 4 5 6 7 8 9 0 - ="),[2,"bksp"]],[[1.5,"tab"],...jt("q w e r t y u i o p [ ]"),[1.5,"key \\\\"]],[[1.75,"caps"],...jt("a s d f g h j k l ; \'"),[2.25,"enter"]],[[2.25,"shift l"],...jt("z x c v b n m , . /"),[2.75,"shift r"]],[[1.5,"ctrl l"],[1,"super"],[1.5,"alt l"],[7,"space"],[1.5,"alt r"],[1,"fn"],[1.5,"ctrl r"]]];var Qe=4,qe=2.4,co=Qe+qe/2;var tr=6,nr=2,qn=24,te=38,ne=1.2,ee=3;var io=tr*qn+2*ee,lo=nr*te+2*ee,lt=qn-2*ne,st=te-2*ne;var fo=D(0,0,lt,st,1.8,4),uo=[0,1,2].map(t=>D(4,st-6.6-t*3.2,lt-4,st-5.2-t*3.2,.7,2)),ho=D(lt/2-4.5,st-19,lt/2+4.5,st-15,1,3),po=D(lt-5.6,st/2-7,lt-2.8,st/2+2,1.2,3),vo=D(2.6,2.6,lt-2.6,st-2.6,1.4,3);var er=26;var rr=27;var mo=rr-1.4;var go=[er+9,46];var or=20;var Mo=or/2;var bo=Math.SQRT1_2*Math.sqrt(3);var sr=12,ar=15,cr=8,ir=15,lr=5;var fr=ir+lr,xo=2*fr+sr*ar+cr;var Bt=68,I=140;var ur=2,hr=1.6,dr=1.8,pr=7,vr=6,mr=2.2,gr=.9,wo=ur+hr+dr+pr+vr+mr+gr;var Mr=[[4,I-44],[Bt-4,I-44],[Bt-4,I-5],[36,I-5],[36,I-30],[4,I-30]],et=[9,12,Bt-9,I-48],yo=[[10,I-41,26,I-34,1.4],[45,I-40,54,I-35,1.2],[57,I-42,62,I-36,1.2],[42,I-27,56,I-13,1.8]],In=[[0,0],[Bt,0],[Bt,I],[0,I]],ko=[In,Mr,[[et[0],et[1]],[et[2],et[1]],[et[2],et[3]],[et[0],et[3]]],In];var br=7,xr=10,wr=8,Ao=wr*2+xr*(br-1);var yr=7,kr=13,Ar=10;var zn=2*kr+(yr-1)*Ar;var Hn=34;var on=5,Eo=un([[zn-2,0],[zn-2,Hn],[2,Hn],[2,0]],[.6,4,4,.6],on),To=[on,3*(on+1)];var So=[-Math.SQRT1_2,-Math.SQRT1_2];var Er=8,Tr=84;var Sr=13;var Co=Tr+5;var Ro=(Er-1)*Sr+9;var Cr=2.1;var Po=Cr+1;var Bo=[Math.SQRT1_2,-Math.SQRT1_2];var kt=3,G=36,rt=11,ht=8,Ot=2.6,Dt=2,Rr=1.6,Pr=[-22,-11,0,11,22],Br=40,Nr=2.35,re=.8,oe=.6,jn=(t,n,e)=>{let r=t<0?1:t;return n===r?t<0?e*re:e:t>=0&&n===r+1?e*oe:Dt},Lr=({stage:t,svg:n,read:e},r)=>{let s=dn(),[,o,i]=Un.sieve,c=cn(45,.5,Nr),h=ht+kt*rt+Dt+i*(1+oe),M=ht+kt*rt+2*Dt+o*re,d=[];for(let[a,f]of[[-G,0],[G,0],[0,-G],[0,G]])d.push([a,f,M-h],[a,f,h]);ln(c,d,200,166);let m=Ft(c),x=m(0,0,0)[1],b=a=>m(0,0,a)[1]-x,w=wn(G,72),A=wn(G-Ot,72),k=$("g",{},n),B=(a,f)=>fn(w.map(g=>m(g.u,g.v,a)).concat(w.map(g=>m(g.u,g.v,f))));nt(tt(k),{sil:q(B(0,ht)),crease:q(A.map(a=>m(a.u,a.v,ht)))});let E=Array.from({length:kt},()=>({s:tt(k),mesh:$("path",{class:"nf lo"},k)})),y=(a,f,g)=>{let v=[[]];for(let[L,ft]of a){let xt=m(L,ft,f),Lt=Fn(c,xt[0],xt[1],g);Math.hypot(L,ft)<G-Ot&&Math.hypot(Lt[0],Lt[1])<G-Ot?v[v.length-1].push(xt):v[v.length-1].length&&v.push([])}return v.filter(L=>L.length>1)},C=(a,f)=>Array.from({length:29},(g,v)=>[a[0]+(f[0]-a[0])*v/28,a[1]+(f[1]-a[1])*v/28]),z=Pr.flatMap(a=>[C([a,-G],[a,G]),C([-G,a],[G,a])]);z.push(Array.from({length:73},(a,f)=>{let g=Math.PI/4+f/72*Math.PI*2,v=G-Ot-.05;return[v*Math.cos(g),v*Math.sin(g)]}));let F=B(0,rt),W=A.map(a=>m(a.u,a.v,rt)),R=z.flatMap(a=>y(a,Rr,rt)),N=(a,f)=>a.map(g=>[g[0],g[1]+f]),H=Array.from({length:kt},()=>me(Dt)),V=H.map(()=>NaN),X=-2,l=r;function u(a){let f=ht;H.forEach((g,v)=>{if(f+=Zn(g,a),f!==V[v]){V[v]=f;let L=b(f);nt(E[v].s,{sil:q(N(F,L)),crease:q(N(W,L))}),E[v].mesh.setAttribute("d",R.map(ft=>an(N(ft,L))).join(""))}f+=rt})}let p=Wt(t,(a,f)=>(u(f),H.some(g=>!Me(g,f))));s.add(p.unregister);function S(a,f){if(a===X)return;X=a;let g=a<0?1:a;H.forEach((v,L)=>ge(v,jn(a,L,l),f,Math.abs(L-g)*Br)),E.forEach((v,L)=>v.s.sil.classList.toggle("hi",L===g)),e.textContent=a<0?"rest":`sieve ${kt-a} \\xB7 0`,p.wake()}S(-1,-1e9),u(0);let P=()=>{let a=ht;return H.map((f,g)=>{a+=jn(-1,g,l);let v=m(0,0,a+rt/2)[1];return a+=rt,v})},T=P(),O=a=>T.reduce((f,g,v)=>Math.abs(a[1]-g)<Math.abs(a[1]-T[f])?v:f,0);return s.add(hn(t,{move:a=>S(O(a),performance.now()),leave:()=>S(-1,performance.now())})),s.add(()=>n.replaceChildren()),{set:a=>{l=a,T=P();let f=X;X=-2,S(f,performance.now())},destroy:s.dispose}},Q=210,Z=26,At=5,Ir=15,pt=6,On=1/9,it=Q*.62,dt=38,zr=t=>{let n=sn(Math.min(t,1-t)/.08,0,1);return n*n*(3-2*n)},se=Q/pt/2,Hr=se/2,jr=t=>{let n=t-it,e=n<0?se:Hr;return Math.abs(n)>=e?0:Math.cos(Math.PI/2*(Math.abs(n)/e))**2},Or=({stage:t,svg:n,read:e},r)=>{let s=dn(),o=r,i=null,c=2.4,h=qt(1,{eps:.002}),M=cn(45,.5,1.8);ln(M,[[0,0,0],[Q,Z,0],[Q,0,0],[0,Z,0],[0,0,dt],[it,-8,dt]],200,168);let d=Ft(M),m=Wn(M),x=$("g",{},n),[b,w]=Rt(0,0,Q,Z,5,1.3);nt(tt(x),Ct(d,m,b,w,0,At));let A=$("path",{class:"nf lo"},x),k=$("g",{},x),B=[];for(let R=0;R<pt;R++){let N={...tt(k),dots:[]};for(let H=0;H<9;H++)N.dots.push(xe(N.g,M,1,"dot off"));B.push(N)}let E=[[-8,-3,0,dt-4,it-5.5],[Z+3,Z+8,0,dt-4,it+Z+5.5],[-8,Z+8,dt-4,dt,it+Z+8.5]].map(([R,N,H,V,X])=>{let l=tt(k),[u,p]=Rt(it-1.6,R,it+1.6,N,1.4,.6);return nt(l,Ct(d,m,u,p,H,V)),l.sil.style.transition="none",{el:l,key:X}}),y=Array.from({length:pt},()=>qt(0,{eps:.03})),C=-1,z="",F=0,W=Wt(t,R=>{let N=tn(h,R),H=Qt()?0:1;i||(h.t=H),c+=R*h.x;let V=[];for(let a=0;a<pt;a++){let f=a/pt+c*On,g=f-Math.floor(f),v=Math.floor(f);V.push({j:a,x:g*Q,s:zr(g),serial:141+v*pt+a})}let X=-1;if(i){let a=34;for(let f of V)f.s>.6&&Math.abs(f.x-i[0])<a&&(a=Math.abs(f.x-i[0]),X=f.j)}C=X,y.forEach((a,f)=>{a.t=f===C?11:0,tn(a,R)&&(N=!0)}),V.sort((a,f)=>a.x-f.x);let l=0,u=0,p=E.map((a,f)=>({id:"g"+f,key:a.key,g:a.el.g}));V.forEach((a,f)=>{let g=B[f],v=Ir*a.s,L=a.x-v/2,ft=a.x+v/2,xt=Z/2-v/2,Lt=Z/2+v/2,vn=At+y[a.j].x,mn=vn+v;if(p.push({id:f,key:a.x+Z/2,g:g.g}),v<.3){g.g.setAttribute("visibility","hidden");return}g.g.removeAttribute("visibility");let[ue,he]=Rt(L,xt,ft,Lt,2.6*a.s,.9*a.s);nt(g,Ct(d,m,ue,he,vn,mn));let _t=a.j===C;g.sil.classList.toggle("hi",_t);let gn=v*.2,Mn=_(.55*a.s*M.S);g.dots.forEach((It,Xt)=>{nn(It,d(a.x+(Xt%3-1)*gn,Z/2+(Math.floor(Xt/3)-1)*gn,mn)),It.setAttribute("rx",String(Mn)),It.setAttribute("ry",String(_(Mn*M.k))),It.setAttribute("class",a.serial>>Xt&1?_t?"dot":"dot m":"dot off")}),_t&&(u=a.serial),l=Math.max(l,jr(a.x)*a.s)}),p.sort((a,f)=>a.key-f.key);let S=p.map(a=>a.id).join();S!==z&&(z=S,p.forEach(a=>k.appendChild(a.g)));let P=Math.round(l*100);if(P!==F){F=P;let a=P?`color-mix(in srgb, var(--hl-hi) ${P}%, var(--hl-edge))`:"";E.forEach(f=>{f.el.sil.style.stroke=a})}let T=(c*On*Q%21+21)%21,O=[];for(let a=T;a<Q;a+=21)a>5&&a<Q-5&&O.push(Jt(d(a,4,At),d(a,Z-4,At)));return A.setAttribute("d",O.join("")),e.textContent=`rate ${h.x.toFixed(2)}\\xD7`+(C>=0?` \\xB7 #${String(u).padStart(4,"0")}`:""),Qt()&&!i&&h.x===0?N:!0});return s.add(W.unregister),s.add(hn(t,{move:R=>{i=Fn(M,R[0],R[1],At),h.t=o,W.wake()},leave:()=>{i=null,W.wake()}})),s.add(()=>n.replaceChildren()),{set:R=>{o=R,i&&(h.t=R),W.wake()},destroy:s.dispose}};var Dr=24,ae=7,$r=11;var Fr=17,Wr=17;var _r=Wr+ae*$r,No=_r+Fr;var Lo=Dr-ae-2.6;var Xr=9,Gr=14;var Io=Xr*Gr;var Zr=40;var zo=-Zr-8;var Ho=[Math.SQRT1_2*Math.sqrt(.75),Math.SQRT1_2*Math.sqrt(.75),.5];function ce(t,n){return pn({id:"slow",label:"Crates riding a belt through a gate. Hovering slows the clock without stopping it.",rest:"rate 1.00\\xD7",engine:Or},t,n)}function ie(t,n){return pn({id:"cabinet",label:"A rack of twelve blades: the pointer\'s height pulls the nearest ones out on their rails, the farther the less.",rest:"rest",engine:De},t,n)}function le(t,n){return pn({id:"sieve",label:"Three test sieves stacked over a pan: the pointer\'s height picks one, it rises clear of the stack, and every mesh is bare.",rest:"rest",engine:Lr},t,n)}var Yr={slow:ce,cabinet:ie,sieve:le};function fe(){document.querySelectorAll("[data-hairline]").forEach(t=>{let n=Yr[t.getAttribute("data-hairline")];n&&!t.__hl&&(t.__hl=n(t,{play:!0,intensity:.7}))})}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",fe):fe();})();\n';

// worker/revamp.js
var REVAMP_VERSION = "r1";
var CSS_PATH = "/revamp/site-" + REVAMP_VERSION + ".css";
var JS_PATH = "/revamp/hairline-" + REVAMP_VERSION + ".js";
function revampAsset(pathname) {
  const long = { "cache-control": "public, max-age=31536000, immutable" };
  if (pathname === CSS_PATH) return new Response(revamp_css_default, { headers: { "content-type": "text/css; charset=utf-8", ...long } });
  if (pathname === JS_PATH) return new Response(hairline_min_js_default, { headers: { "content-type": "text/javascript; charset=utf-8", ...long } });
  return null;
}
function duplicateSlugRedirect(pathname) {
  const m = pathname.match(/^\/insights\/v\d+_([a-z0-9-]{3,120})\/?$/);
  return m ? "/insights/" + m[1] : null;
}
var esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
var strip = (s) => String(s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
var DUP = /(^|\/)insights\/v\d+_/;
function niceDate(d) {
  const t = /* @__PURE__ */ new Date(d + "T12:00:00Z");
  return isNaN(t) ? esc(d) : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
function renderFresh(posts) {
  if (!posts || !posts.length) return "";
  const items = posts.map((p) => `<li><a href="/insights/${esc(p.slug)}"><b>${esc(p.title)}</b><span>${niceDate(p.date)}${p.dek ? " \xB7 " + esc(p.dek) : ""}</span></a></li>`).join("");
  return `<section class="rv-fresh live-strip" aria-labelledby="rv-fresh-h"><div class="wrap"><div class="sechead"><h2 id="rv-fresh-h">Just published</h2><a href="/archive">Every piece</a></div><ol>${items}</ol></div></section>`;
}
function renderMethod(c) {
  const n = (k, label) => c[k] ? `<span><b>${esc(c[k])}</b>${label}</span>` : "";
  return `<section class="rv-method" aria-labelledby="rv-method-h"><div class="wrap"><div class="g"><div><h2 id="rv-method-h">How every piece is made</h2><p class="lede">One person, one story a week, and the same three checks before anything goes out.</p><ol><li><b>Start from the source.</b><span>The week's news is read where it was first published, and every source is named on the page.</span></li><li><b>Check every number.</b><span>Each number on this site comes from the piece it belongs to, with the source beside it.</span></li><li><b>Write the caveat.</b><span>The strongest objection goes on the page too. If something is wrong, the correction gets published.</span></li></ol><p class="counts">${n("pieces", "pieces")}${n("tips", "tips for Monday")}${n("explainers", "short MES explainers")}<span><b>0</b>sponsors</span></p></div><div class="fig" data-hairline="slow" role="img" aria-label="A line drawing of crates riding a conveyor belt through a gate"></div></div></div></section><script src="${JS_PATH}" defer><\/script>`;
}
function transformHome(html, fresh) {
  let h = html;
  const fb = h.match(/<section class="funnyband">([\s\S]*?)<\/section>/);
  if (fb) {
    const href = (fb[1].match(/<a class="ffl" href="([^"]+)"/) || [])[1] || "/laughs";
    const ft = strip((fb[1].match(/<span class="ft">([\s\S]*?)<\/span>/) || [])[1]);
    const go = strip((fb[1].match(/<span class="fgo">([\s\S]*?)<\/span>/) || [])[1]).replace(/\s*→\s*$/, "");
    const parts = ft.split(" \xB7 ");
    const title = parts[0] || ft, when = parts.slice(1).join(" \xB7 ");
    const cell = `<a href="${esc(href)}"><span class="k">New in Fab Laughs</span><b>${esc(title)}</b><span class="m">${esc([when, go].filter(Boolean).join(" \xB7 "))}</span></a>`;
    const nr = h.search(/<nav class="newrow[^"]*"/);
    const close = nr >= 0 ? h.indexOf("</nav>", nr) : -1;
    if (close > 0 && title) {
      const inner = h.slice(nr, close);
      const cells = (inner.match(/<a /g) || []).length;
      if (cells < 4) h = h.slice(0, close) + cell + h.slice(close);
      h = h.replace(fb[0], "");
    }
  }
  const freshHtml = renderFresh(fresh);
  if (freshHtml) {
    const hs = h.indexOf('<section class="hero3');
    const he = hs >= 0 ? h.indexOf("</section>", hs) : -1;
    if (he > 0) h = h.slice(0, he + 10) + freshHtml + h.slice(he + 10);
    else h = h.replace(/<main([^>]*)>/, (m) => m + freshHtml);
  }
  const st = h.match(/<section class="strip"[^>]*>([\s\S]*?)<\/section>/);
  if (st) {
    const nums = [...st[1].matchAll(/<b[^>]*>([^<]+)<\/b>\s*<span>([^<]+)<\/span>/g)];
    const pick = (re) => {
      const x = nums.find((m) => re.test(m[2]));
      return x ? strip(x[1]) : "";
    };
    const counts = { pieces: pick(/breakdown|piece/i), tips: pick(/tip/i), explainers: pick(/explainer/i) };
    h = h.replace(st[0], renderMethod(counts));
  }
  h = h.replace(/<li>Ram Agarwal<\/li>/g, "");
  return h;
}
function rewriteAll(res) {
  if (typeof HTMLRewriter === "undefined") return res;
  const dropDup = { element(el) {
    const href = el.getAttribute("href") || "";
    if (DUP.test(href)) el.remove();
  } };
  return new HTMLRewriter().on("head", { element(el) {
    el.append(`<link rel="stylesheet" href="${CSS_PATH}">`, { html: true });
  } }).on("time.clock", { element(el) {
    el.remove();
  } }).on("a.card", dropDup).on("a.rowi", dropDup).on("li > a", { element(el) {
    const href = el.getAttribute("href") || "";
    if (DUP.test(href)) el.remove();
  } }).on(".card .meta span", { text(t) {
    if (/^\s*\d+\s+min read\s*$/.test(t.text)) t.remove();
  } }).transform(res);
}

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
var CSS = ((headers_default.Link || "").match(/<(\/css\/site\.[^>]+\.css)>/) || [])[1] || "/css/site.css";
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
    try {
      target = new URL(loc, url);
    } catch (e) {
      return res;
    }
    if (target.host !== url.host) return res;
    if (!target.search && url.search) target.search = url.search;
    return Response.redirect(target.href, 301);
  }
  const m = url.pathname.match(/^\/insights\/([a-z0-9-]{3,120})\/?$/);
  if (res.status === 404 && m && env.DB) {
    const post = await getPost(env, m[1]);
    if (post) {
      return withHeaders(new Response(request.method === "HEAD" ? null : renderPost(post), {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" }
      }));
    }
  }
  const ct = res.headers.get("content-type") || "";
  if (res.status === 200 && ct.includes("text/html") && request.method !== "HEAD") {
    let fresh = [];
    if (env.DB && (bare === "/" || bare === "/archive")) {
      const latest = await recentPosts(env, 6);
      for (const p of latest) {
        if (fresh.length >= 4) break;
        if (!await hasStaticPage(env, url, p.slug)) fresh.push(p);
      }
    }
    const headers = new Headers(res.headers);
    headers.delete("content-length");
    headers.delete("etag");
    let body = res.body;
    if (bare === "/") {
      body = transformHome(await res.text(), fresh);
    } else if (fresh.length && typeof HTMLRewriter !== "undefined") {
      const html = renderFresh(fresh);
      body = new HTMLRewriter().on("main", { element(el) {
        el.prepend(html, { html: true });
      } }).transform(new Response(res.body, res)).body;
    }
    const out = rewriteAll(new Response(body, { status: 200, headers }));
    return withHeaders(new Response(out.body, { status: 200, headers }));
  }
  return withHeaders(new Response(res.body, res));
}
function withHeaders(out) {
  for (const k in headers_default) if (!out.headers.has(k)) out.headers.set(k, headers_default[k]);
  return out;
}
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
async function getPost(env, slug) {
  try {
    return await env.DB.prepare("SELECT * FROM posts WHERE slug = ? AND status = 'live'").bind(slug).first();
  } catch (e) {
    console.error("D1 getPost", e && (e.stack || e));
    return null;
  }
}
async function recentPosts(env, n) {
  try {
    const r = await env.DB.prepare(
      "SELECT slug, date, title, dek FROM posts WHERE status = 'live' AND date >= date('now','-21 day') ORDER BY date DESC, created_at DESC LIMIT ?"
    ).bind(n).all();
    return r.results || [];
  } catch (e) {
    console.error("D1 recentPosts", e && (e.stack || e));
    return [];
  }
}
async function hasStaticPage(env, url, slug) {
  try {
    const r = await env.ASSETS.fetch(new Request(url.origin + "/insights/" + slug, { method: "HEAD" }));
    return r.status === 200 || r.status >= 300 && r.status < 400;
  } catch (e) {
    return false;
  }
}
async function liveIndex(env) {
  return json({ ok: true, posts: env.DB ? await recentPosts(env, 50) : [] });
}
async function liveImage(env, slug) {
  if (!/^[a-z0-9-]{3,120}$/.test(slug)) return new Response("Not found", { status: 404 });
  const key = "img:" + slug;
  const hit = await env.SUBS.getWithMetadata(key, { type: "arrayBuffer" });
  if (hit && hit.value) {
    return new Response(hit.value, { headers: {
      "content-type": hit.metadata && hit.metadata.type || "image/png",
      "cache-control": "public, max-age=31536000, immutable"
    } });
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
var esc2 = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
var arr = (s) => {
  try {
    const v = JSON.parse(s || "[]");
    return Array.isArray(v) ? v : [];
  } catch (e) {
    return [];
  }
};
var safeUrl = (u) => /^https:\/\//i.test(String(u || "")) ? String(u) : "";
function niceDate2(d) {
  const t = /* @__PURE__ */ new Date(d + "T12:00:00Z");
  return isNaN(t) ? esc2(d) : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
function renderPost(p) {
  const url = `${ORIGIN}/insights/${p.slug}`;
  const story = arr(p.story), caveats = arr(p.caveats), sources = arr(p.sources);
  const img = p.image_src ? `/live-img/${p.slug}` : "";
  const video = safeUrl(p.video_url);
  const desc = p.dek || story[0] || "";
  const words = [p.title, p.dek, ...story].join(" ").split(/\s+/).length;
  const mins = Math.max(1, Math.round(words / 220));
  const ld = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    datePublished: p.date,
    description: desc,
    author: { "@type": "Person", name: "Ram Agarwal" },
    publisher: { "@type": "Organization", name: "FabSpeak" },
    mainEntityOfPage: url
  }).replace(/</g, "\\u003c");
  return `<!DOCTYPE html><html lang="en" data-theme="light"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#FFFFFF">
<title>${esc2(p.title)} \u2014 FabSpeak</title><meta name="description" content="${esc2(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:site_name" content="FabSpeak"><meta property="og:type" content="article"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc2(p.title)} \u2014 FabSpeak"><meta property="og:description" content="${esc2(desc)}">
${img ? `<meta property="og:image" content="${ORIGIN}${img}"><meta name="twitter:image" content="${ORIGIN}${img}">` : ""}
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="application/rss+xml" title="FabSpeak" href="/feed.xml">
<link rel="stylesheet" href="${CSS}"><link rel="stylesheet" href="${CSS_PATH}">
<script>(function(){var s=null;try{s=localStorage.getItem('fabspeak-theme')}catch(e){}document.documentElement.setAttribute('data-theme',s==='dark'?'dark':'light')})();<\/script>
<script type="application/ld+json">${ld}<\/script></head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="site"><div class="wrap row"><a class="brand logo" href="/"><img class="mark3d" src="/img/mark-120.png" alt="" width="40" height="40"><span class="wm">Fab<b>Speak</b></span></a>
<nav class="main" aria-label="Primary"><a href="/start">Topics</a><a href="/archive">Archive</a><a href="/laughs">Fab Laughs</a><a href="/watch">Watch</a><a href="/about">About</a><a href="/search">Search</a><a href="/subscribe" class="sub">Subscribe</a></nav>
<div class="mrow"><a class="btn gold small" href="/subscribe">Subscribe</a><details class="mnav"><summary aria-label="Open the menu"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>Menu</summary><nav class="mlinks" aria-label="Menu"><a href="/ai">AI on the factory floor</a><a href="/mes">MES &amp; shop-floor systems</a><a href="/semiconductors">Semiconductors</a><a href="/archive">Archive</a><a href="/laughs">Fab Laughs</a><a href="/watch">Watch</a><a href="/tips">Tips</a><a href="/about">About</a><a href="/search">Search</a></nav></details></div></div></header>
<main id="main"><section class="insight-head"><div class="wrap narrow"><div class="meta"><span>Read</span>${p.series ? `<span>${esc2(p.series)}</span>` : ""}<span>${niceDate2(p.date)}</span><span>${mins} min read</span>${p.category ? `<span class="cat-chip">${esc2(p.category)}</span>` : ""}</div>
<h1>${esc2(p.title)}</h1>${p.dek ? `<p class="dek">${esc2(p.dek)}</p>` : ""}</div></section>
<div class="wrap narrow">
${img ? `<figure class="mech"><a href="${img}" target="_blank" rel="noopener" aria-label="Open the picture at full size"><img src="${img}" onerror="var f=this.closest('figure');if(f)f.remove()" alt="The picture from the post: ${esc2(p.title)}" loading="lazy" width="1400" height="1750"></a><figcaption>The picture from the post.<a class="zoom" href="${img}" target="_blank" rel="noopener">Open full size</a></figcaption></figure>` : ""}
${p.big_value ? `<div class="block gold"><h2 class="lab">The number</h2><div class="bignum">${esc2(p.big_value)}</div><p style="color:var(--ink-muted);margin-top:6px">${esc2(p.big_label)}</p></div>` : ""}
${story.length ? `<div class="prose" style="margin:30px 0"><h2 class="ah">The story</h2>${story.map((s) => `<p>${esc2(s)}</p>`).join("")}</div>` : ""}
${video ? `<div class="block soft"><h2 class="lab">Watch</h2><p><a href="${esc2(video)}" rel="noopener">Watch the video</a></p></div>` : ""}
${caveats.length ? `<div class="block caveat"><h2 class="lab">The honest caveat</h2><ul>${caveats.map((c) => `<li>${esc2(c)}</li>`).join("")}</ul></div>` : ""}
${p.tip ? `<div class="block soft"><h2 class="lab">Tip</h2><p>${esc2(p.tip)}</p></div>` : ""}
${p.question ? `<div class="block soft"><h2 class="lab">Your turn</h2><p class="question">${esc2(p.question)}</p><a class="chip" href="https://www.linkedin.com/in/ram-agarwal-20a61058" rel="noopener">Argue with me on LinkedIn</a></div>` : ""}
${sources.length ? `<div class="block soft"><h2 class="lab">Sources</h2><ol class="srcs">${sources.map((s) => `<li>${esc2(s && s.text)}${s && safeUrl(s.url) ? ` <a href="${esc2(s.url)}" rel="noopener">link</a>` : ""}</li>`).join("")}</ol></div>` : ""}
</div></main>
<footer class="site"><div class="wrap fine">\xA9 2026 FabSpeak. Independent. Every number on this site comes from the piece it belongs to. <a href="/">Home</a> \xB7 <a href="/archive">Archive</a> \xB7 <a href="/subscribe">Subscribe</a></div></footer>
</body></html>`;
}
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
function originOk(request, url) {
  const ok = (o2) => ALLOWED_ORIGINS.has(o2) || o2 === url.origin;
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
  const back = (ok, msg, status) => wantsJson ? json(ok ? { ok: true } : { ok: false, error: msg }, ok ? 200 : status || 400, status === 429 ? { "retry-after": "60" } : {}) : Response.redirect(url.origin + "/subscribe?" + (ok ? "ok=1" : "err=1"), 303);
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
  const slim = (r) => r && { path: r.path, status: r.status, bytes: r.bytes, ms: r.ms, error: r.error };
  return {
    at: (/* @__PURE__ */ new Date()).toISOString(),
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
export {
  index_default as default
};
