/* FabSpeak revamp layer r2 (Claude, 2026-12-21). Plain JS, no dependencies, runs after the page's own script.
   Each block checks for its own elements and does nothing when they are missing. */
(function(){
'use strict';
var d=document,root=d.documentElement,W=window;
var reduce=W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePtr=W.matchMedia&&W.matchMedia('(hover:hover) and (pointer:fine)').matches;
function css(v){return getComputedStyle(root).getPropertyValue(v).trim()}
function onReady(f){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',f);else f()}

onReady(function(){
/* ── 1. Wafer map: a die grid that an inspection sweep crosses every few seconds ── */
(function(){
  var hero=d.querySelector('.hero3');if(!hero||!W.HTMLCanvasElement)return;
  var box=d.createElement('div');box.className='fx-wafer';box.setAttribute('aria-hidden','true');
  var cv=d.createElement('canvas');box.appendChild(cv);hero.insertBefore(box,hero.firstChild);
  var ctx=cv.getContext('2d');if(!ctx)return;
  var base=d.createElement('canvas'),bctx=base.getContext('2d');
  var dies=[],S=0,dpr=1,N=21,cell=0,R=0,C=0,col={},running=false,raf=0,last=0,t0=0,done=false,PASSES=2;
  function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
  function colors(){col={line:css('--line')||'#e1e1e1',ink:css('--ink-faint')||'#5f5f5f',gold:css('--gold-fill')||'#F5B301',bad:css('--danger')||'#C4302B',bg:css('--bg-deep')||'#fff'}}
  function place(){var hp=hero.querySelector('.hp');if(!hp)return;var h=hero.getBoundingClientRect(),r=hp.getBoundingClientRect();
    var size=Math.round(Math.min(r.width*1.18,680));box.style.setProperty('--ws',size+'px');
    box.style.setProperty('--wx',Math.round(r.left-h.left+r.width/2-size/2)+'px');box.style.setProperty('--wy',Math.round(Math.min(r.bottom-h.top-size*0.62,h.height-size-18))+'px')}
  function build(){
    place();
    var w=box.clientWidth;if(!w)return false;dpr=Math.min(2,W.devicePixelRatio||1);S=Math.round(w*dpr);
    cv.width=base.width=S;cv.height=base.height=S;C=S/2;R=S*0.47;cell=(2*R)/N;dies=[];
    for(var r=0;r<N;r++)for(var c=0;c<N;c++){
      var x=-R+c*cell,y=-R+r*cell,cx=[x,x+cell],cy=[y,y+cell],ok=true;
      for(var a=0;a<2;a++)for(var b=0;b<2;b++){if(Math.hypot(cx[a],cy[b])>R*0.965)ok=false}
      if(ok){var i=dies.length;dies.push({x:C+x,y:C+y,bad:rnd(i)<0.06,ph:rnd(i+99)})}}
    colors();drawBase();return true}
  function drawBase(){
    var g=bctx;g.clearRect(0,0,S,S);
    g.beginPath();g.arc(C,C,R,0,Math.PI*2);g.lineWidth=1.2*dpr;g.strokeStyle=col.ink;g.globalAlpha=.55;g.stroke();
    // the notch
    g.globalAlpha=1;g.fillStyle=col.bg;g.beginPath();g.arc(C,C+R,R*0.035,0,Math.PI*2);g.fill();
    g.globalAlpha=.55;g.beginPath();g.arc(C,C+R,R*0.035,Math.PI*1.05,Math.PI*1.95);g.stroke();
    g.globalAlpha=.9;g.lineWidth=1*dpr;g.strokeStyle=col.line;var p=cell*0.1;
    dies.forEach(function(o){g.strokeRect(o.x+p,o.y+p,cell-2*p,cell-2*p)});g.globalAlpha=1}
  function frame(ts){
    raf=0;if(!running)return;
    if(ts-last<41){raf=requestAnimationFrame(frame);return}last=ts;if(!t0)t0=ts;
    var period=7000;if(ts-t0>=period*PASSES){stop();done=true;still();return}
    var u=((ts-t0)%period)/period;        // 0..1 sweep progress
    var sx=C-R*1.15+u*(R*2.6);                      // sweep x position
    ctx.clearRect(0,0,S,S);ctx.drawImage(base,0,0);
    var p=cell*0.14;
    for(var i=0;i<dies.length;i++){var o=dies[i],mid=o.x+cell/2,dx=sx-mid;
      if(dx<0)continue;                             // not inspected yet this pass
      var age=dx/(R*0.9),a;
      if(o.bad){a=Math.min(.55,.2+age*.6);ctx.fillStyle=col.bad}
      else{a=Math.max(.07,.6-age*1.4)*(0.75+o.ph*.25);ctx.fillStyle=col.gold}
      ctx.globalAlpha=a;ctx.fillRect(o.x+p,o.y+p,cell-2*p,cell-2*p)}
    // the sweep line itself
    if(sx>C-R&&sx<C+R){var hh=Math.sqrt(Math.max(0,R*R-(sx-C)*(sx-C)));
      var gr=ctx.createLinearGradient(sx-cell*1.6,0,sx,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,col.gold);
      ctx.globalAlpha=.35;ctx.fillStyle=gr;ctx.fillRect(sx-cell*1.6,C-hh,cell*1.6,hh*2);
      ctx.globalAlpha=.9;ctx.fillStyle=col.gold;ctx.fillRect(sx-dpr,C-hh,2*dpr,hh*2)}
    ctx.globalAlpha=1;raf=requestAnimationFrame(frame)}
  function still(){ // reduced motion: one finished map, no sweep
    ctx.clearRect(0,0,S,S);ctx.drawImage(base,0,0);var p=cell*0.14;
    dies.forEach(function(o){ctx.globalAlpha=o.bad?.35:.1+o.ph*.08;ctx.fillStyle=o.bad?col.bad:col.gold;ctx.fillRect(o.x+p,o.y+p,cell-2*p,cell-2*p)});ctx.globalAlpha=1}
  function start(){if(running||reduce||done)return;running=true;if(!raf)raf=requestAnimationFrame(frame)}
  function stop(){running=false;if(raf){cancelAnimationFrame(raf);raf=0}}
  function init(){if(!build())return;box.classList.add('on');if(reduce||done)still();else start()}
  var visible=true;
  if('IntersectionObserver' in W){new IntersectionObserver(function(es){visible=es[0].isIntersecting;visible&&!d.hidden?start():stop()}).observe(hero)}
  d.addEventListener('visibilitychange',function(){d.hidden?stop():visible&&start()});
  var rt=0;W.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(build()&&(reduce||done))still()},180)});
  new MutationObserver(function(){colors();drawBase();if(reduce||done)still()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
  if('requestIdleCallback' in W)requestIdleCallback(init,{timeout:900});else setTimeout(init,200);
})();

/* ── 2. Hero number: decodes once, like an instrument settling ── */
(function(){
  var b=d.querySelector('.hero3 .hnum b');if(!b||reduce)return;
  var fin=b.textContent,chars='0123456789',n=0,steps=16;
  var sr=d.createElement('span');sr.className='fx-sr';sr.textContent=fin;b.parentNode.insertBefore(sr,b);b.setAttribute('aria-hidden','true');
  var iv=setInterval(function(){n++;
    b.textContent=fin.replace(/[0-9]/g,function(ch,i){return n/steps>(i+1)/fin.length?ch:chars[(Math.random()*10)|0]});
    if(n>=steps){clearInterval(iv);b.textContent=fin;b.removeAttribute('aria-hidden');sr.remove()}},45);
})();

/* ── 3. Receipts strip: count up once when it scrolls in ── */
(function(){
  var bs=[].slice.call(d.querySelectorAll('.strip b')).filter(function(b){return /^\d+$/.test(b.textContent.trim())&&!b.dataset.n});
  if(!bs.length||reduce||!('IntersectionObserver' in W))return;
  bs=bs.filter(function(b){return b.getBoundingClientRect().top>innerHeight});if(!bs.length)return;
  bs.forEach(function(b){var n=+b.textContent.trim();b.dataset.fxn=n;b.setAttribute('aria-label',String(n));if(n)b.textContent='0'});
  var io=new IntersectionObserver(function(es,o){es.forEach(function(e){if(!e.isIntersecting)return;o.unobserve(e.target);
    var b=e.target,n=+b.dataset.fxn,t0=0;if(!n)return;
    (function st(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1100);p=1-Math.pow(1-p,3);b.textContent=String(Math.round(n*p));if(p<1)requestAnimationFrame(st)})(performance.now())})},{threshold:.4});
  bs.forEach(function(b){io.observe(b)});
})();

/* ── 4. Cursor spotlight on cards and doors ── */
(function(){
  if(!finePtr||reduce)return;
  d.addEventListener('pointermove',function(e){var el=e.target&&e.target.closest&&e.target.closest('.card,.door');if(!el)return;
    var r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
})();

/* ── 5. Spotlight nav: one gold line that slides to the link you point at ── */
(function(){
  var nav=d.querySelector('nav.main');if(!nav)return;
  var links=[].slice.call(nav.querySelectorAll('a:not(.sub)'));if(!links.length)return;
  var here=location.pathname.replace(/\/+$/,'').replace(/\.html$/,'')||'/';
  links.forEach(function(a){var p=new URL(a.href,location.href).pathname.replace(/\/+$/,'').replace(/\.html$/,'');
    if(p&&p!=='/'&&(here===p||here.indexOf(p+'/')===0))a.setAttribute('aria-current','page')});
  var ink=d.createElement('span');ink.className='fx-ink';ink.setAttribute('aria-hidden','true');nav.appendChild(ink);nav.classList.add('fx-has-ink');
  function to(a){if(!a){ink.style.opacity='0';return}
    ink.style.width=(a.offsetWidth-16)+'px';ink.style.transform='translateX('+(a.offsetLeft+8)+'px)';ink.style.opacity='1'}
  function home(){to(nav.querySelector('a[aria-current="page"]:not(.sub)'))}
  links.forEach(function(a){a.addEventListener('pointerenter',function(){to(a)});a.addEventListener('focus',function(){to(a)})});
  nav.addEventListener('pointerleave',home);nav.addEventListener('focusout',function(){setTimeout(function(){if(!nav.contains(d.activeElement))home()},0)});
  if(reduce)ink.style.transition='none';
  W.addEventListener('resize',home);home();
})();

/* ── 6. Reading progress and minutes left, on articles only ── */
(function(){
  if(!d.querySelector('.insight-head'))return;
  var main=d.getElementById('main');if(!main)return;
  var end=d.querySelector('.share')||d.querySelector('aside.author')||main;
  var bar=d.createElement('div');bar.className='fx-progress';bar.setAttribute('aria-hidden','true');d.body.appendChild(bar);
  var left=d.createElement('div');left.className='fx-left';left.setAttribute('aria-hidden','true');d.body.appendChild(left);
  var mins=0;d.querySelectorAll('.insight-head .meta span').forEach(function(sp){var m=/^\s*(\d+)\s*min read\s*$/.exec(sp.textContent);if(m)mins=+m[1]});
  var pend=false;
  function upd(){pend=false;var top=main.getBoundingClientRect().top+scrollY,stop=end.getBoundingClientRect().top+scrollY-innerHeight*.6;
    var p=Math.min(1,Math.max(0,(scrollY-top+80)/Math.max(1,stop-top)));
    bar.style.transform='scaleX('+p.toFixed(4)+')';
    if(mins>=2){var m=Math.ceil(mins*(1-p));left.textContent=m<=0?'Done. Thanks for reading':m+' min left';left.classList.toggle('show',p>.06&&p<.999)}}
  W.addEventListener('scroll',function(){if(!pend){pend=true;requestAnimationFrame(upd)}},{passive:true});
  W.addEventListener('resize',upd);upd();
})();

/* ── 7. Border beam around the weekly email form, only while it is on screen ── */
(function(){
  d.querySelectorAll('.brief3 form[data-brief]').forEach(function(f){
    if(f.parentNode.classList.contains('fx-beam'))return;
    var w=d.createElement('div');w.className='fx-beam';f.parentNode.insertBefore(w,f);w.appendChild(f);
    if(reduce||!('IntersectionObserver' in W))return;
    new IntersectionObserver(function(es){es.forEach(function(e){w.classList.toggle('run',e.isIntersecting)})},{threshold:.3}).observe(w)});
})();

/* ── 8. Theme switch: the new theme spreads out from the button you pressed ── */
(function(){
  var orig=W.fsTheme;if(typeof orig!=='function')return;
  var px=innerWidth-60,py=30;
  d.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('.tswitch');if(b){px=e.clientX;py=e.clientY}},true);
  d.addEventListener('keydown',function(e){var b=d.activeElement;if(b&&b.classList&&b.classList.contains('tswitch')&&(e.key==='Enter'||e.key===' ')){var r=b.getBoundingClientRect();px=r.left+r.width/2;py=r.top+r.height/2}},true);
  W.fsTheme=function(){
    if(reduce||!d.startViewTransition){return orig()}
    root.classList.add('fx-vt-theme');
    var t=d.startViewTransition(function(){orig()});
    t.ready.then(function(){var rr=Math.hypot(Math.max(px,innerWidth-px),Math.max(py,innerHeight-py));
      root.animate({clipPath:['circle(0px at '+px+'px '+py+'px)','circle('+rr+'px at '+px+'px '+py+'px)']},
        {duration:520,easing:'cubic-bezier(.23,1,.32,1)',pseudoElement:'::view-transition-new(root)'})}).catch(function(){});
    t.finished.then(function(){root.classList.remove('fx-vt-theme')},function(){root.classList.remove('fx-vt-theme')})};
})();

/* ── 9. Quick search: press / or Ctrl K anywhere, results as you type ── */
(function(){
  if(!W.HTMLDialogElement||!W.fetch)return;
  var onSearchPage=/\/search(\.html)?$/.test(location.pathname);
  var IDX=null,loading=null,dlg,inp,list,st,sel=-1,hits=[];
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function load(){if(IDX)return Promise.resolve(IDX);if(loading)return loading;
    loading=fetch('/search-index.json').then(function(r){return r.json()}).then(function(j){IDX=j;return j});return loading}
  function make(){
    dlg=d.createElement('dialog');dlg.className='fx-cmd';dlg.setAttribute('aria-label','Search FabSpeak');
    dlg.innerHTML='<div class="fx-in"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'+
      '<input type="text" enterkeyhint="go" role="combobox" aria-expanded="true" aria-controls="fx-cmd-list" aria-autocomplete="list" placeholder="Search every piece: a company, a term, a number" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div>'+
      '<ul id="fx-cmd-list" role="listbox" aria-label="Results"></ul><div class="fx-st"><span role="status" aria-live="polite"></span><span>Enter opens. Arrow keys move.</span></div>';
    d.body.appendChild(dlg);inp=dlg.querySelector('input');list=dlg.querySelector('ul');st=dlg.querySelector('[role=status]');
    inp.addEventListener('input',run);
    inp.addEventListener('keydown',function(e){
      if(e.key==='Escape'){e.preventDefault();dlg.close();return}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!hits.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;mark()}
      else if(e.key==='Enter'){var a=list.querySelectorAll('a')[sel<0?0:sel];if(a){e.preventDefault();location.href=a.href}
        else if(inp.value.trim()){e.preventDefault();location.href='/search?q='+encodeURIComponent(inp.value.trim())}}});
    dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
  }
  function mark(){var as=list.querySelectorAll('a');as.forEach(function(a,i){a.setAttribute('aria-selected',i===sel?'true':'false')});
    if(as[sel]){as[sel].scrollIntoView({block:'nearest'});inp.setAttribute('aria-activedescendant',as[sel].id)}}
  function run(){
    var s=(inp.value||'').toLowerCase().trim();sel=-1;
    if(!s){hits=[];list.innerHTML='';st.textContent=IDX?'Type to search '+IDX.length+' pieces.':'Loading the index…';return}
    if(!IDX){st.textContent='Loading the index…';load().then(run,function(){st.textContent='Search could not load. Try the archive.'});return}
    var ws=s.split(/[^a-z0-9$%.+-]+/).filter(Boolean);
    function hit(x,w){if(!x.w)x.w=x.k.split(/[^a-z0-9$%.+-]+/);for(var i=0;i<x.w.length;i++){var v=x.w[i];if(v===w||(w.length>2&&v.indexOf(w)===0))return true}return false}
    hits=IDX.filter(function(x){return ws.every(function(w){return hit(x,w)})});
    hits.forEach(function(x){var tl=x.t.toLowerCase();x.sc=ws.reduce(function(a,w){return a+(tl.indexOf(w)>-1?3:1)},0)});
    hits.sort(function(a,b){return b.sc-a.sc});hits=hits.slice(0,8);
    list.innerHTML=hits.map(function(x,i){return '<li role="presentation"><a role="option" id="fx-o'+i+'" aria-selected="false" href="/'+esc(x.u)+'">'+esc(x.t)+'<span class="d">'+esc(x.date||'')+'</span></a></li>'}).join('');
    st.textContent=hits.length?hits.length+(hits.length===8?'+ results':' result'+(hits.length===1?'':'s')):'Nothing matches. Try a broader word.';
    if(hits.length){sel=0;mark()}}
  function open(){if(!dlg)make();load().then(run,function(){});if(!dlg.open)dlg.showModal();inp.select();run()}
  d.addEventListener('keydown',function(e){
    var t=e.target,typing=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)){e.preventDefault();open();return}
    if(e.key==='/'&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!onSearchPage){e.preventDefault();open()}});
  if(!onSearchPage){var mrow=d.querySelector('header.site .mrow'),mn=mrow&&mrow.querySelector('details.mnav');
    if(mn){var sb=d.createElement('button');sb.type='button';sb.className='fx-sbtn';sb.setAttribute('aria-label','Search FabSpeak');
      sb.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
      sb.addEventListener('click',open);mrow.insertBefore(sb,mn)}}
  if(!onSearchPage&&finePtr){d.querySelectorAll('nav.main a[href$="search"],nav.main a[href$="search.html"]').forEach(function(a){
    var k=d.createElement('span');k.className='fx-hint';k.textContent='/';k.setAttribute('aria-hidden','true');a.appendChild(k);
    a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();open()})})}
})();
});
})();
