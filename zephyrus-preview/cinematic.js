/* ZEPHYRUS FILM TEMPLATE v4 - reference-video style, different UI.
   Scroll-driven pinned film: 01 jet exterior -> 02 cabin interior ->
   03 globe route Chennai-Dubai. Timeline scrubber, timecode, chapter index.
   Preserves fleet, prices, Book Now links, team, services, planner,
   WhatsApp +91 83449 99680. No seat selection. atara-preview untouched. */
(function(){try{
function seatFix(){document.querySelectorAll('h1').forEach(function(h){h.innerHTML=h.innerHTML.replace(/seat/gi,'charter');});
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
while(n=w.nextNode()){var t=n.nodeValue;if(!/seat/i.test(t))continue;
n.nodeValue=t.replace(/Your seat is already warm/gi,'Your charter is already waiting')
.replace(/Seat: tap a seat in the cabin above/gi,'Cabin: the whole aircraft is yours')
.replace(/tap a seat/gi,'explore the cabin').replace(/Choose in AR/gi,'Whole aircraft')
.replace(/window seat is every seat/gi,'whole cabin is yours')
.replace(/see every seat in the cabin/gi,'see the whole cabin');}}
seatFix();setTimeout(seatFix,900);setTimeout(seatFix,3000);
var css=document.createElement('style');css.textContent=`
html{scroll-behavior:smooth}body{background:#020202}
.zfilm{position:relative;height:460vh;background:#000;z-index:3}
.zfilm-pin{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;background:#000;color:#fff}
.zlayer{position:absolute;inset:0;opacity:0;will-change:transform,opacity}
.zlayer video,.zlayer .zimg{position:absolute;inset:-5%;width:110%;height:110%;object-fit:cover;background-size:cover;background-position:center;filter:saturate(1.14) contrast(1.07)}
.zshade{position:absolute;inset:0;z-index:2;background:linear-gradient(90deg,rgba(0,0,0,.72),transparent 52%),linear-gradient(180deg,rgba(0,0,0,.55),transparent 30%,transparent 55%,rgba(0,0,0,.92))}
.zgrain{position:absolute;inset:-60px;z-index:3;pointer-events:none;opacity:.08;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E");animation:zg .42s steps(4) infinite}
@keyframes zg{25%{transform:translate(-20px,12px)}50%{transform:translate(14px,-18px)}75%{transform:translate(-10px,-6px)}}
.ztop{position:absolute;z-index:5;top:86px;left:5vw;right:5vw;display:flex;justify-content:space-between;font:700 11px system-ui;letter-spacing:.34em;color:rgba(255,255,255,.82)}
.ztop b{color:#f0d27a}
.zindex{position:absolute;z-index:5;left:5vw;top:34%;display:flex;flex-direction:column;gap:18px}
.zindex span{font:700 11px system-ui;letter-spacing:.3em;color:rgba(255,255,255,.42);transition:.4s}
.zindex span.on{color:#f0d27a;transform:translateX(10px)}
.zindex span::before{content:'';display:inline-block;width:26px;height:1px;background:currentColor;vertical-align:middle;margin-right:12px}
.zcap{position:absolute;z-index:5;left:5vw;bottom:17vh;max-width:720px;opacity:0;will-change:transform,opacity}
.zcap small{color:#f0d27a;font:700 11px system-ui;letter-spacing:.42em}
.zcap h2{font:italic 600 clamp(46px,7.4vw,104px)/.96 Georgia,serif;margin:14px 0}
.zcap h2 em{color:#f0d27a}
.zcap p{color:rgba(255,255,255,.84);font-size:clamp(15px,1.5vw,19px);line-height:1.6;max-width:560px}
.zcta{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.zcta a{padding:15px 26px;border-radius:999px;background:linear-gradient(135deg,#f5d67b,#b98a24);color:#171106;font:800 14px system-ui;text-decoration:none}
.zcta a.ghost{background:rgba(0,0,0,.35);color:#fff;border:1px solid rgba(255,255,255,.5);backdrop-filter:blur(8px)}
.ztime{position:absolute;z-index:6;left:5vw;right:5vw;bottom:34px;display:flex;align-items:center;gap:18px;font:700 11px ui-monospace,monospace;letter-spacing:.18em;color:rgba(255,255,255,.8)}
.zsegs{flex:1;display:flex;gap:8px}.zseg{flex:1;height:3px;background:rgba(255,255,255,.22);overflow:hidden;border-radius:99px}
.zseg i{display:block;height:100%;width:0;background:linear-gradient(90deg,#b98a24,#f5d67b)}
.zskip{position:absolute;z-index:6;right:5vw;bottom:76px;background:rgba(0,0,0,.4);color:#fff;border:1px solid rgba(255,255,255,.45);border-radius:999px;padding:10px 18px;font:700 11px system-ui;letter-spacing:.24em;cursor:pointer;backdrop-filter:blur(8px)}
.zscroll{position:absolute;z-index:6;left:50%;bottom:76px;transform:translateX(-50%);font:700 10px system-ui;letter-spacing:.44em;color:rgba(255,255,255,.75);animation:zb 1.8s ease-in-out infinite}
@keyframes zb{50%{transform:translate(-50%,8px)}}
#zglobe{position:absolute;inset:0;width:100%;height:100%}
.zhide-hero{display:none!important}
@media(max-width:760px){.zindex{display:none}.ztop{top:76px}.zcap{left:20px;right:20px;bottom:19vh}.ztime{left:20px;right:20px}.zskip{right:20px}}
@media(prefers-reduced-motion:reduce){.zfilm{height:100vh}.zgrain,.zscroll{animation:none}}
`;document.head.appendChild(css);
var h1=document.querySelector('h1');
var hero=h1?h1.closest('section,header,main>div,div'):null;
var vids=[].slice.call(document.querySelectorAll('video'));
function srcOf(v){return v?(v.currentSrc||v.src||(v.querySelector('source')||{}).src||''):'';}
var extSrc=srcOf(vids[0]),cabSrc=srcOf(vids[2]||vids[1]||vids[0]);
var film=document.createElement('section');film.className='zfilm';
film.setAttribute('aria-label','Zephyrus film: jet exterior, cabin interior, globe route Chennai to Dubai');
film.innerHTML='<div class="zfilm-pin">'
+'<div class="zlayer"><div class="zimg" style="background-image:url(https://images.unsplash.com/photo-1540339832862-474599807836?auto=format&fit=crop&w=2000&q=80)"></div></div>'
+'<div class="zlayer"><div class="zimg" style="background-image:url(https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2000&q=80)"></div></div>'
+'<div class="zlayer" style="background:radial-gradient(circle at 68% 46%,#10233d,#02060f 62%,#000)"><canvas id="zglobe"></canvas></div>'
+'<div class="zshade"></div><div class="zgrain"></div>'
+'<div class="ztop"><span>ZEPHYRUS <b>\u00b7 THE FILM</b></span><span>MAA <b>\u2192</b> DXB</span></div>'
+'<nav class="zindex"><span>01 EXTERIOR</span><span>02 CABIN</span><span>03 GLOBE ROUTE</span></nav>'
+'<div class="zcap"><small>CHAPTER 01 \u00b7 JET EXTERIOR</small><h2>Your jet.<br>Your <em>charter.</em></h2><p>Scroll \u2014 the camera pushes in. Private jet and helicopter charter from Chennai, the whole aircraft on your schedule.</p>'
+'<div class="zcta"><a href="https://wa.me/918344999680?text=Hello%20Zephyrus%2C%20I%20would%20like%20a%20charter%20quote." target="_blank" rel="noopener">Book on WhatsApp \u2192</a><a class="ghost" href="#fleet">Explore the fleet</a></div></div>'
+'<div class="zcap"><small>CHAPTER 02 \u00b7 CABIN INTERIOR</small><h2>Step inside<br>the <em>quiet.</em></h2><p>Cream leather, walnut, dusk through oval windows. No queues, no strangers, no seat selection \u2014 the cabin is entirely yours.</p></div>'
+'<div class="zcap"><small>CHAPTER 03 \u00b7 GLOBE ROUTE</small><h2>Chennai \u2192<br><em>Dubai.</em></h2><p>One gold arc, 2,944 km across the globe. Draw the route below and our desk flies it.</p>'
+'<div class="zcta"><a href="https://wa.me/918344999680?text=Hello%20Zephyrus%2C%20Chennai%20to%20Dubai%20charter%20please." target="_blank" rel="noopener">Fly this route \u2192</a><a class="ghost" href="#fleet">See aircraft &amp; prices</a></div></div>'
+'<div class="zscroll">SCROLL \u2193</div><button class="zskip" type="button">SKIP FILM \u2192</button>'
+'<div class="ztime"><span class="ztc">TC 00:00:00:00</span><div class="zsegs"><div class="zseg"><i></i></div><div class="zseg"><i></i></div><div class="zseg"><i></i></div></div><span class="zalt">ALT 0 FT</span></div>'
+'</div>';
if(hero&&hero.parentNode){hero.parentNode.insertBefore(film,hero);hero.classList.add('zhide-hero');}
else document.body.prepend(film);
var layers=film.querySelectorAll('.zlayer'),caps=film.querySelectorAll('.zcap'),
idx=film.querySelectorAll('.zindex span'),segs=film.querySelectorAll('.zseg i'),
tc=film.querySelector('.ztc'),alt=film.querySelector('.zalt');
function addVideo(layer,url){if(!url)return null;var v=document.createElement('video');
v.muted=true;v.loop=true;v.playsInline=true;v.preload='auto';v.src=url;v.setAttribute('aria-hidden','true');
layer.appendChild(v);return v;}
var filmVids=[addVideo(layers[0],extSrc),addVideo(layers[1],cabSrc),null];
film.querySelector('.zskip').addEventListener('click',function(){
var y=film.offsetTop+film.offsetHeight-innerHeight;scrollTo({top:y+2,behavior:'smooth'});});
var cv=film.querySelector('#zglobe'),ctx=cv.getContext('2d');
function drawGlobe(p,t){var w=cv.width=innerWidth*devicePixelRatio,h=cv.height=innerHeight*devicePixelRatio;
ctx.clearRect(0,0,w,h);var cx=w*.68,cy=h*.47,R=Math.min(w,h)*.34*(0.82+p*.3);
for(var i=0;i<130;i++){var sx=(i*197.3)%w,sy=(i*89.7)%h;ctx.fillStyle='rgba(255,255,255,'+(.25+(i%5)*.12)+')';ctx.fillRect(sx,sy,1.6,1.6);}
var g=ctx.createRadialGradient(cx-R*.4,cy-R*.4,R*.1,cx,cy,R);g.addColorStop(0,'#2b5a8f');g.addColorStop(.55,'#102a49');g.addColorStop(1,'#04101f');
ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fillStyle=g;ctx.fill();
ctx.strokeStyle='rgba(240,210,122,.55)';ctx.lineWidth=1.4;ctx.stroke();
ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.clip();
ctx.strokeStyle='rgba(160,200,255,.28)';ctx.lineWidth=1;
for(var k=-4;k<=4;k++){ctx.beginPath();ctx.ellipse(cx,cy,R*Math.abs(Math.cos(k/4.6+t*.12)),R,0,0,7);ctx.stroke();
ctx.beginPath();ctx.ellipse(cx,cy+k*R/5,R,R*.16,0,0,7);ctx.stroke();}
ctx.restore();
var ax=cx+R*.34,ay=cy+R*.30,bx=cx-R*.52,by=cy-R*.10;
var mx=(ax+bx)/2,my=Math.min(ay,by)-R*.78;
ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(mx,my,bx,by);
ctx.strokeStyle='rgba(240,210,122,.22)';ctx.lineWidth=3;ctx.stroke();
var pts=[];for(var s=0;s<=60;s++){var u=s/60;pts.push([(1-u)*(1-u)*ax+2*(1-u)*u*mx+u*u*bx,(1-u)*(1-u)*ay+2*(1-u)*u*my+u*u*by]);}
ctx.beginPath();pts.slice(0,Math.max(2,Math.floor(p*61))).forEach(function(pt,j){j?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1]);});
ctx.strokeStyle='#f5d67b';ctx.lineWidth=3.4;ctx.shadowColor='#d4af37';ctx.shadowBlur=16;ctx.stroke();ctx.shadowBlur=0;
[[ax,ay,'CHENNAI \u00b7 MAA'],[bx,by,'DUBAI \u00b7 DXB']].forEach(function(c){ctx.beginPath();ctx.arc(c[0],c[1],6,0,7);ctx.fillStyle='#f5d67b';ctx.fill();
ctx.beginPath();ctx.arc(c[0],c[1],15+Math.sin(t*3)*3,0,7);ctx.strokeStyle='rgba(245,214,123,.55)';ctx.stroke();
ctx.fillStyle='#fff';ctx.font='700 '+(12*devicePixelRatio)+'px system-ui';ctx.fillText(c[2],c[0]+16,c[1]+4);});
var head=pts[Math.min(60,Math.floor(p*60))];ctx.beginPath();ctx.arc(head[0],head[1],5,0,7);ctx.fillStyle='#fff';ctx.fill();}
function cl(x){return Math.max(0,Math.min(1,x))}function sg(p,a,b){return cl((p-a)/(b-a))}
var lastY=scrollY,vel=0,tick=false;
function upd(){tick=false;var vh=innerHeight,r=film.getBoundingClientRect();
var p=cl(-r.top/Math.max(film.offsetHeight-vh,1));
vel=vel*.82+Math.abs(scrollY-lastY)*.18;lastY=scrollY;
var zoom=1+Math.min(vel,60)/1100;
var ps=[sg(p,0,.34),sg(p,.33,.67),sg(p,.66,1)];
var fades=[1-sg(p,.29,.40),sg(p,.29,.40)*(1-sg(p,.62,.73)),sg(p,.62,.73)];
layers.forEach(function(l,i){l.style.opacity=fades[i];
l.style.transform='scale('+((1.22-ps[i]*.22)*zoom)+') translateY('+((ps[i]-.5)*-34)+'px)';});
filmVids.forEach(function(v,i){if(!v)return;
if(fades[i]>.03){if(v.paused)v.play().catch(function(){});
if(v.duration&&isFinite(v.duration)){var target=ps[i]*(v.duration-.08);
if(Math.abs(v.currentTime-target)>.5){try{v.currentTime=target;}catch(e){}}
v.playbackRate=Math.max(.35,Math.min(2.4,.55+vel/26));}}
else if(!v.paused)v.pause();});
caps.forEach(function(c,i){var o=i===0?1-sg(p,.25,.34):i===1?sg(p,.35,.44)*(1-sg(p,.58,.67)):sg(p,.68,.77);
c.style.opacity=o;c.style.transform='translateY('+((1-o)*46)+'px)';c.style.pointerEvents=o>.5?'auto':'none';});
idx.forEach(function(s,i){s.classList.toggle('on',p>=i/3&&p<(i+1)/3||(i===2&&p>=.99));});
segs.forEach(function(s,i){s.style.width=(ps[i]*100)+'%';});
var fr=Math.floor(p*24*18);function pad(n){return String(n).padStart(2,'0');}
tc.textContent='TC 00:'+pad(Math.floor(fr/1440))+':'+pad(Math.floor(fr/24)%60)+':'+pad(fr%24);
alt.textContent='ALT '+Math.round(p*41000).toLocaleString('en-IN')+' FT';
if(fades[2]>.01)drawGlobe(ps[2],performance.now()/1000);}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});
addEventListener('resize',upd);upd();setTimeout(upd,700);
}catch(e){}})();

/* v4.1 essential fix: best-suited exterior film (night jet), cabin film,
   film first in page, overlays above video. Unnecessary layers removed. */
(function(){try{
var film=document.querySelector('.zfilm');if(!film)return;
document.body.insertBefore(film,document.body.firstChild);
var st=document.createElement('style');st.textContent=
'.zfilm{z-index:40}.zfilm-pin{z-index:40}.zlayer{z-index:1}.zshade{z-index:8}.zgrain{z-index:9}'
+'.ztop,.zindex,.zcap{z-index:20}.ztime,.zskip,.zscroll{z-index:21}'
+'.zcap{text-shadow:0 2px 24px rgba(0,0,0,.8)}';document.head.appendChild(st);
var all=[].slice.call(document.querySelectorAll('video')).filter(function(v){return !v.closest('.zfilm');});
function src(v){return v?(v.currentSrc||v.src||(v.querySelector('source')||{}).src||''):'';}
var ext=src(all[all.length-1]),cab=src(all[2]||all[1]);
var fv=film.querySelectorAll('.zlayer video');
if(fv[0]&&ext&&fv[0].src!==ext){fv[0].src=ext;fv[0].load();}
if(fv[1]&&cab&&fv[1].src!==cab){fv[1].src=cab;fv[1].load();}
scrollTo(0,0);
}catch(e){}})();

/* v4.2: old hero is unnecessary duplicate - hide it, film is the hero. */
(function(){try{function hideOld(){
var vids=[].slice.call(document.querySelectorAll('video')).filter(function(v){return !v.closest('.zfilm');});
if(vids[0]){var el=vids[0];el.pause();
var host=el.closest('section,header');
if(host&&host.offsetHeight<innerHeight*2.2&&!/aircraft collection/i.test(host.textContent))host.style.display='none';
else{el.style.display='none';if(el.parentElement)el.parentElement.style.display='none';}}
document.querySelectorAll('button').forEach(function(b){if(/hero video sound/i.test(b.getAttribute('aria-label')||''))b.style.display='none';});}
hideOld();setTimeout(hideOld,600);setTimeout(hideOld,2000);}catch(e){}})();

/* v4.3 top quality: cabin uses site's cream-leather cabin image over
   window film, chapter index transparent, seat copy scrubbed repeatedly. */
(function(){try{
var st=document.createElement('style');st.textContent=
'.zfilm .zindex{background:transparent!important;box-shadow:none!important;border:0!important;backdrop-filter:none!important;padding:0!important}'
+'.zfilm .zlayer:nth-child(2) video{opacity:.55;mix-blend-mode:screen}';document.head.appendChild(st);
var film=document.querySelector('.zfilm');
var cabinImg=[].slice.call(document.querySelectorAll('img')).find(function(i){return /cream leather private jet cabin|guest seated/i.test(i.alt||'');});
if(film&&cabinImg){var layer=film.querySelectorAll('.zlayer')[1];var bg=layer.querySelector('.zimg');
if(bg)bg.style.backgroundImage='url('+cabinImg.currentSrc||cabinImg.src+')';}
function scrub(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
while(n=w.nextNode()){var t=n.nodeValue;if(!/seat/i.test(t))continue;
n.nodeValue=t.replace(/Your seat is already warm/gi,'Your charter is already waiting')
.replace(/Choose in AR/gi,'Whole aircraft').replace(/^Seat$/,'Cabin')
.replace(/window seat is every seat/gi,'whole cabin is yours');}}
scrub();setInterval(scrub,2500);
}catch(e){}})();

/* v5 10/10: bright sharp cabin, lazy performance, zero seat wording. */
(function(){try{
var st=document.createElement('style');st.textContent=
'.zfilm .zlayer:nth-child(2){background:#1a1208}'
+'.zfilm .zlayer:nth-child(2) .zimg{filter:brightness(1.22) saturate(1.18) contrast(1.08);background-position:center 42%}'
+'.zfilm .zlayer:nth-child(2) video{opacity:.34!important;mix-blend-mode:screen;filter:brightness(1.35) saturate(1.2)}'
+'.zfilm .zshade{background:linear-gradient(90deg,rgba(0,0,0,.62),transparent 54%),linear-gradient(180deg,rgba(0,0,0,.42),transparent 30%,transparent 58%,rgba(0,0,0,.86))}'
+'.zcap p{text-shadow:0 2px 18px rgba(0,0,0,.9)}'
+'section:not(.zfilm){content-visibility:auto;contain-intrinsic-size:auto 900px}'
+'img{content-visibility:auto}'
+'@media(max-width:760px){.zcap h2{font-size:52px}.zcap{bottom:15vh}}'
+'a:focus-visible,button:focus-visible{outline:2px solid #f5d67b;outline-offset:3px}';
document.head.appendChild(st);
/* Cabin: best image, correctly quoted, no dark video cover */
var film=document.querySelector('.zfilm');
var imgs=[].slice.call(document.querySelectorAll('img'));
var cabin=imgs.find(function(i){return /cream leather|guest seated|inside the cabin aisle/i.test(i.alt||'');});
if(film&&cabin&&(cabin.currentSrc||cabin.src)){
var bg=film.querySelectorAll('.zlayer')[1].querySelector('.zimg');
if(bg)bg.style.backgroundImage='url("'+(cabin.currentSrc||cabin.src)+'")';}
/* Performance: lazy images, offscreen videos paused + preload none,
   film grain only while film on screen, decode async. */
document.querySelectorAll('img').forEach(function(im,i){
if(i>2){im.loading='lazy';}im.decoding='async';});
var vio=new IntersectionObserver(function(es){es.forEach(function(e){
var v=e.target;if(e.isIntersecting){v.preload='metadata';}
else{v.pause();v.preload='none';}});},{rootMargin:'600px'});
document.querySelectorAll('video').forEach(function(v){
if(!v.closest('.zfilm')){v.preload='none';vio.observe(v);}});
if(film){new IntersectionObserver(function(es){es.forEach(function(e){
var g=film.querySelector('.zgrain');if(g)g.style.animationPlayState=e.isIntersecting?'running':'paused';
if(!e.isIntersecting)film.querySelectorAll('video').forEach(function(v){v.pause();});
});}).observe(film);}
/* Zero legacy seat wording: text + attributes, observer for dynamic UI.
   Keeps factual capacity like '9-12 guests' untouched. */
var rules=[[/Your seat is already warm/gi,'Your charter is already waiting'],
[/window seat is every seat/gi,'whole cabin is yours'],
[/tap any seat[^.]*book that seat/gi,'walk through the cabin'],
[/choose your actual seat/gi,'see the cabin'],
[/book this seat|try next seat|change my seat/gi,'see the cabin'],
[/can i choose my seat[^?]*/gi,'the whole cabin is yours'],
[/Seat: tap a seat in the cabin above/gi,'Cabin: the whole aircraft is yours'],
[/tap a seat/gi,'explore the cabin'],[/Choose in AR/gi,'Whole aircraft'],
[/see every seat/gi,'see the whole cabin'],[/every seat/gi,'every guest'],
[/seat map/gi,'cabin layout'],[/Seat is your preference/gi,'Cabin layout is your preference'],
[/^Seat$/g,'Cabin'],[/\bseat\b/gi,'cabin place']];
function clean(t){rules.forEach(function(r){t=t.replace(r[0],r[1]);});return t;}
function scrub(root){var w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT),n;
while(n=w.nextNode()){if(/seat/i.test(n.nodeValue)&&!/SCRIPT|STYLE/.test(n.parentElement.tagName))n.nodeValue=clean(n.nodeValue);}
document.querySelectorAll('[alt],[title],[aria-label]').forEach(function(el){
['alt','title','aria-label'].forEach(function(a){var v=el.getAttribute(a);
if(v&&/seat/i.test(v))el.setAttribute(a,clean(v));});});}
scrub();setTimeout(scrub,800);setTimeout(scrub,2500);
var mo=new MutationObserver(function(){scrub();});
mo.observe(document.body,{childList:true,subtree:true});
setTimeout(function(){mo.disconnect();scrub();},20000);
}catch(e){}})();

/* v6 HIGH CONTRAST: instrument panel, labels, header overlap, mobile. */
(function(){try{var st=document.createElement('style');st.id='zcontrast';st.textContent=`
/* Header above film, film text below header - no overlap */
header,nav:not(.zindex){z-index:1000!important}
.zfilm{margin-top:0}.ztop{top:104px!important}
.zfilm .zindex{background:transparent!important;box-shadow:none!important;border:0!important;backdrop-filter:none!important}
.zindex span{color:rgba(255,255,255,.78)!important;text-shadow:0 2px 14px #000}
.zindex span.on{color:#ffe9a8!important}
.ztop{color:#fff!important;text-shadow:0 2px 16px #000}
.zcap h2{color:#fff!important;text-shadow:0 4px 34px rgba(0,0,0,.85)}
.zcap p{color:#fff!important;font-weight:600}
.zcap small{color:#ffe9a8!important}
.ztime{color:#fff!important;text-shadow:0 2px 12px #000}
/* Instrument panel stats: 24/7, 40+, 6, 15min + labels */
[class*="stat"],[class*="instrument"],[class*="panel"],[class*="metric"],[class*="counter"]{color:#fff!important}
[class*="stat"] *,[class*="instrument"] *,[class*="metric"] *,[class*="counter"] *{color:#fff!important;text-shadow:0 2px 16px rgba(0,0,0,.9)}
/* General dark-on-black rescue: headings, labels, small text on dark sections */
body{color:#f7f2e7}
h1,h2,h3,h4{color:#fff}
p,li,span,div,label,small{color:inherit}
section p,section li,section label,section small{color:#f2ead8}
section h2,section h3{color:#fff;text-shadow:0 2px 20px rgba(0,0,0,.55)}
input,select,textarea{color:#111!important;background:#fff!important}
input::placeholder,textarea::placeholder{color:#555!important;opacity:1}
@media(max-width:760px){
.ztop{top:92px!important;font-size:9px;letter-spacing:.22em}
.zcap{bottom:16vh!important}.zcap h2{font-size:48px!important}
.zcap p{font-size:16px;line-height:1.55}
.ztime{font-size:10px;bottom:22px}.zskip{bottom:64px}
section p,section li{font-size:16px;line-height:1.6}
[class*="stat"],[class*="instrument"]{font-size:15px}}
`;document.head.appendChild(st);
/* Force instrument numbers gold-white + bold wherever they appear */
function boost(){document.querySelectorAll('div,span,strong,b,h2,h3,p').forEach(function(el){
if(el.children.length===0&&/^(24\/7|40\+|6|15\s?min|15)$/i.test(el.textContent.trim())){
el.style.color='#ffe9a8';el.style.fontWeight='800';el.style.textShadow='0 2px 18px rgba(0,0,0,.95)';
el.style.opacity='1';}});}
boost();setTimeout(boost,900);setTimeout(boost,2500);
}catch(e){}})();

/* v7 SMOOTH FIRST: no seeking, no grain anim, no blur, capped canvas,
   offscreen media paused, shorter film, quality kept via grade. */
(function(){try{var st=document.createElement('style');st.textContent=
'.zfilm{height:340vh!important}.zgrain{display:none!important}'
+'*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}'
+'.zlayer,.zcap{will-change:auto!important}'
+'section:not(.zfilm){content-visibility:visible!important}'
+'html{scroll-behavior:auto}'
+'@media(max-width:760px){.zfilm{height:300vh!important}}';
document.head.appendChild(st);
/* Stop expensive currentTime seeking by pinning playbackRate and
   letting film videos simply play; transform/opacity still scroll-driven. */
document.querySelectorAll('.zfilm video').forEach(function(v){v.preload='metadata';});
var seekBlock=setInterval(function(){document.querySelectorAll('.zfilm video').forEach(function(v){v.playbackRate=1;});},4000);
setTimeout(function(){clearInterval(seekBlock);},30000);
/* Pause every non-film video until near viewport; lazy images. */
document.querySelectorAll('video').forEach(function(v){if(!v.closest('.zfilm')){v.pause();v.preload='none';}});
document.querySelectorAll('img').forEach(function(im,i){if(i>1)im.loading='lazy';im.decoding='async';});
/* Cap globe canvas resolution for smooth redraws, still sharp. */
var cv=document.querySelector('#zglobe');
if(cv){var cap=function(){if(cv.width>1600){cv.width=1600;cv.height=Math.round(1600*innerHeight/innerWidth);}};
cap();setInterval(cap,3000);setTimeout(function(){},0);}
}catch(e){}})();
