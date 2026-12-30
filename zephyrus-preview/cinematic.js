/* ZEPHYRUS CINEMATIC SUPER SCROLL v1 - loaded by zephyrus-preview/index.html
   Jet hero scroll zoom, cabin interior scroll, globe route Chennai-Dubai,
   premium dark gold + HUD, letterbox, gold particles, marquee, fleet tilt.
   Additive only: fleet, prices, Book Now aircraft.html links, team,
   services, planner and WhatsApp number are untouched. No seat selection. */
(function(){try{
var css=document.createElement('style');css.id='cine-super-css';css.textContent=`
:root{--cine-gold:#d4af37;--cine-gold2:#f5d67b}html{scroll-behavior:smooth}body{background:#050505}
#cineProgress{position:fixed;top:0;left:0;height:3px;width:0;background:linear-gradient(90deg,#8a6a1c,var(--cine-gold),var(--cine-gold2));z-index:9998;box-shadow:0 0 14px rgba(212,175,55,.8)}
#cineHud{position:fixed;right:14px;bottom:92px;z-index:9997;color:var(--cine-gold2);background:rgba(5,5,5,.55);border:1px solid rgba(212,175,55,.45);border-radius:999px;padding:7px 12px;font:600 11px/1.2 system-ui;letter-spacing:.14em;backdrop-filter:blur(8px);pointer-events:none}
.cine-bar{position:fixed;left:0;right:0;height:0;background:#000;z-index:9996;pointer-events:none;transition:height .6s ease}.cine-bar.top{top:0}.cine-bar.bot{bottom:0}body.cine-on .cine-bar{height:34px}
#cineStars{position:fixed;inset:0;z-index:1;pointer-events:none;opacity:.55}.heroBg,.heroInner{will-change:transform,opacity}
.cine-scene{position:relative;height:280vh;background:#050505;z-index:2}.cine-sticky{position:sticky;top:0;height:100vh;overflow:hidden;background:#000}
.cine-img{position:absolute;inset:-6%;background-size:cover;background-position:center;opacity:0;will-change:transform,opacity}
.cine-img::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55),transparent 35%,transparent 55%,rgba(0,0,0,.88))}
.cine-cap{position:absolute;left:6vw;bottom:12vh;max-width:640px;color:#fff;opacity:0;transform:translateY(34px);z-index:3}
.cine-cap small{color:var(--cine-gold2);letter-spacing:.34em;font:700 11px system-ui}
.cine-cap h2{font-size:clamp(38px,6vw,76px);line-height:.98;margin:12px 0;font-weight:800}.cine-cap h2 em{color:var(--cine-gold2);font-style:normal}
.cine-cap p{color:rgba(255,255,255,.82);font-size:clamp(15px,1.6vw,19px);line-height:1.55}
.cine-route{position:absolute;inset:0;z-index:2;opacity:0;width:100%;height:100%}.cine-route path{fill:none;stroke:var(--cine-gold2);stroke-width:3;stroke-linecap:round;filter:drop-shadow(0 0 8px rgba(212,175,55,.9))}
.cine-city{position:absolute;z-index:3;color:#fff;font:700 12px system-ui;letter-spacing:.22em;opacity:0}.cine-city b{display:block;width:12px;height:12px;border-radius:50%;background:var(--cine-gold2);box-shadow:0 0 0 6px rgba(212,175,55,.25),0 0 22px var(--cine-gold);margin-bottom:8px}
.cine-marquee{overflow:hidden;background:linear-gradient(90deg,#0a0803,#171106,#0a0803);border-block:1px solid rgba(212,175,55,.4);padding:14px 0;position:relative;z-index:2}
.cine-marquee div{display:flex;gap:48px;width:max-content;animation:cineMove 26s linear infinite;color:var(--cine-gold2);font:700 12px system-ui;letter-spacing:.3em;white-space:nowrap}
@keyframes cineMove{to{transform:translateX(-50%)}}
.cine-reveal{opacity:0;transform:translateY(38px);transition:opacity .9s ease,transform .9s cubic-bezier(.2,.7,.2,1)}.cine-reveal.cine-in{opacity:1;transform:none}
.cine-tilt{transition:transform .35s ease,box-shadow .35s ease}.cine-tilt:hover{box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 0 1px rgba(212,175,55,.55),0 0 34px rgba(212,175,55,.22)}
a[href^="aircraft.html"]{position:relative;overflow:hidden}a[href^="aircraft.html"]::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.45),transparent 65%);transform:translateX(-120%);transition:transform .7s ease}a[href^="aircraft.html"]:hover::after{transform:translateX(120%)}
@media(max-width:700px){#cineHud{display:none}body.cine-on .cine-bar{height:18px}.cine-cap{left:20px;right:20px;bottom:10vh}}
@media(prefers-reduced-motion:reduce){.cine-scene{height:auto}.cine-sticky{position:relative;height:100vh}.cine-marquee div{animation:none}}
`;document.head.appendChild(css);
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('h1,h2,p,span,div').forEach(function(e){if(e.children.length===0&&/Your seat\.?/i.test(e.textContent))e.textContent=e.textContent.replace(/Your seat\.?/i,'Your charter.');});
var bar=document.createElement('div');bar.id='cineProgress';document.body.appendChild(bar);
var hud=document.createElement('div');hud.id='cineHud';hud.textContent='MAA \u2192 DXB \u00b7 ALT 0 FT';document.body.appendChild(hud);
['top','bot'].forEach(function(c){var d=document.createElement('div');d.className='cine-bar '+c;document.body.appendChild(d);});
var hero=document.querySelector('.hero')||document.querySelector('header')||document.querySelector('section');
var scene=document.createElement('section');scene.className='cine-scene';scene.setAttribute('aria-label','Cinematic journey from Chennai to Dubai');
scene.innerHTML='<div class="cine-sticky">'
+'<div class="cine-img" style="background-image:url(https://images.unsplash.com/photo-1540339832862-474599807836?auto=format&fit=crop&w=2000&q=80)"></div>'
+'<div class="cine-img" style="background-image:url(https://images.unsplash.com/photo-1540339832862-474599807836?auto=format&fit=crop&w=2000&q=80)"></div>'
+'<div class="cine-img" style="background-image:url(https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2000&q=80)"></div>'
+'<svg class="cine-route" viewBox="0 0 1000 600" preserveAspectRatio="none"><path id="cineArc" d="M120,470 Q500,60 880,300"/></svg>'
+'<div class="cine-city" style="left:10%;top:72%"><b></b>CHENNAI \u00b7 MAA</div><div class="cine-city" style="right:8%;top:42%"><b></b>DUBAI \u00b7 DXB</div>'
+'<div class="cine-cap"><small>01 \u00b7 DEPARTURE</small><h2>Chennai, <em>wheels up.</em></h2><p>Scroll and the jet comes to you \u2014 a private departure on your schedule, from MAA to anywhere.</p></div>'
+'<div class="cine-cap"><small>02 \u00b7 THE CABIN</small><h2>Step inside <em>the quiet.</em></h2><p>Leather, light and room to breathe. The whole aircraft is yours \u2014 no queues, no strangers, no seat selection.</p></div>'
+'<div class="cine-cap"><small>03 \u00b7 THE ROUTE</small><h2>Chennai \u2192 <em>Dubai.</em></h2><p>One gold arc across the globe below. Tell us the city; Zephyrus draws the line.</p></div></div>';
if(hero&&hero.parentNode)hero.parentNode.insertBefore(scene,hero.nextSibling);else document.body.prepend(scene);
var mq=document.createElement('div');mq.className='cine-marquee';
var words='PRIVATE JET CHARTER \u2726 HELICOPTER CHARTER \u2726 CHENNAI \u2192 DUBAI \u2726 10 AIRCRAFT \u2726 EMPTY LEGS \u2726 24/7 CONCIERGE \u2726 ';
mq.innerHTML='<div><span>'+words+'</span><span>'+words+'</span></div>';scene.parentNode.insertBefore(mq,scene.nextSibling);
var imgs=scene.querySelectorAll('.cine-img'),caps=scene.querySelectorAll('.cine-cap'),cities=scene.querySelectorAll('.cine-city'),route=scene.querySelector('.cine-route'),arc=scene.querySelector('#cineArc');
var arcLen=arc.getTotalLength();arc.style.strokeDasharray=arcLen;arc.style.strokeDashoffset=arcLen;
function clamp(v){return Math.max(0,Math.min(1,v))}function seg(p,a,b){return clamp((p-a)/(b-a))}
var ticking=false;
function update(){ticking=false;var y=scrollY,vh=innerHeight,doc=document.documentElement.scrollHeight-vh;
bar.style.width=(doc>0?y/doc*100:0)+'%';
hud.textContent='MAA \u2192 DXB \u00b7 ALT '+Math.round(clamp(y/Math.max(doc,1))*41000).toLocaleString('en-IN')+' FT';
var hb=document.querySelector('.heroBg'),hi=document.querySelector('.heroInner'),hp=clamp(y/vh);
if(hb&&!RM)hb.style.transform='scale('+(1+hp*.28)+') translateY('+(hp*46)+'px)';
if(hi&&!RM){hi.style.transform='translateY('+(-hp*70)+'px)';hi.style.opacity=1-hp*.75;}
var r=scene.getBoundingClientRect(),p=clamp(-r.top/Math.max(scene.offsetHeight-vh,1));
document.body.classList.toggle('cine-on',r.top<vh*.6&&r.bottom>vh*.4);
var ps=[seg(p,0,.34),seg(p,.33,.67),seg(p,.66,1)];
imgs.forEach(function(im,i){var fade=i===0?1-seg(p,.30,.42):i===1?seg(p,.30,.42)*(1-seg(p,.63,.75)):seg(p,.63,.75);
im.style.opacity=RM?(i===0?1:0):fade;im.style.transform='scale('+(1.16-ps[i]*.16)+') translateY('+((ps[i]-.5)*-36)+'px)';});
caps.forEach(function(c,i){var o=RM?(i===0?1:0):(i===0?1-seg(p,.27,.36):i===1?seg(p,.36,.45)*(1-seg(p,.60,.69)):seg(p,.69,.78));
c.style.opacity=o;c.style.transform='translateY('+((1-o)*34)+'px)';});
var rp=seg(p,.68,.96);route.style.opacity=rp;arc.style.strokeDashoffset=arcLen*(1-rp);cities.forEach(function(c){c.style.opacity=rp;});
var cab=document.querySelector('.cabinImg')||document.querySelector('.cabinStage img');
if(cab&&!RM){var cr=cab.getBoundingClientRect(),cp=clamp((vh-cr.top)/(vh+cr.height));cab.style.transform='scale('+(1.08+cp*.14)+') translateY('+((cp-.5)*-24)+'px)';}}
addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(update);}},{passive:true});
addEventListener('resize',update);update();
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('cine-in');io.unobserve(e.target);}});},{threshold:.12});
document.querySelectorAll('section h2,.card,article').forEach(function(e,i){e.classList.add('cine-reveal');e.style.transitionDelay=(i%4)*70+'ms';io.observe(e);});
if(!RM&&matchMedia('(pointer:fine)').matches){document.querySelectorAll('a[href^="aircraft.html"]').forEach(function(a){
var card=a.closest('article,li,div');if(!card||card.classList.contains('cine-tilt'))return;card.classList.add('cine-tilt');
card.addEventListener('mousemove',function(ev){var b=card.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width-.5,y2=(ev.clientY-b.top)/b.height-.5;
card.style.transform='perspective(900px) rotateY('+(x*6)+'deg) rotateX('+(-y2*6)+'deg) translateY(-4px)';});
card.addEventListener('mouseleave',function(){card.style.transform='';});});}
if(!RM){var cv=document.createElement('canvas');cv.id='cineStars';document.body.appendChild(cv);var ctx=cv.getContext('2d'),pts=[];
function size(){cv.width=innerWidth;cv.height=innerHeight;pts=Array.from({length:70},function(){return{x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.6+.4,s:Math.random()*.35+.08,o:Math.random()*.7+.2};});}
size();addEventListener('resize',size);
(function draw(){ctx.clearRect(0,0,cv.width,cv.height);pts.forEach(function(pt){pt.y-=pt.s;if(pt.y<-4){pt.y=cv.height+4;pt.x=Math.random()*cv.width;}
ctx.beginPath();ctx.arc(pt.x,pt.y,pt.r,0,7);ctx.fillStyle='rgba(245,214,123,'+pt.o+')';ctx.fill();});requestAnimationFrame(draw);})();}
}catch(err){}})();

/* Seat-copy cleanup: whole aircraft charter, no seat selection. */
(function(){function fix(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;
while(n=w.nextNode()){var t=n.nodeValue;if(!/seat/i.test(t))continue;
t=t.replace(/Your seat is already warm/gi,'Your charter is already waiting')
.replace(/Your seat\./gi,'Your charter.').replace(/Your seat/gi,'Your charter')
.replace(/tap a seat/gi,'explore the cabin').replace(/Seat:/gi,'Cabin:')
.replace(/choose in AR/gi,'walk through in AR');n.nodeValue=t;}}
fix();setTimeout(fix,800);setTimeout(fix,2500);})();

/* GOATED PRIME v2: scroll-scrubbed VIDEO chapters (site's own films),
   film grain, giant outline type, chapter rail, velocity-aware zoom. */
(function(){try{
var st=document.createElement('style');st.textContent=`
.cine-scene{height:360vh}.cine-vid{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;opacity:0;will-change:transform,opacity;filter:saturate(1.12) contrast(1.06)}
.cine-vid::after{content:''}.cine-grade{position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse at center,transparent 42%,rgba(0,0,0,.62) 100%),linear-gradient(180deg,rgba(0,0,0,.5),transparent 32%,transparent 58%,rgba(0,0,0,.9))}
.cine-grain{position:absolute;inset:-60px;z-index:2;pointer-events:none;opacity:.09;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='.9'/%3E%3C/svg%3E");animation:cineGrain .42s steps(4) infinite}
@keyframes cineGrain{0%{transform:translate(0,0)}25%{transform:translate(-22px,14px)}50%{transform:translate(16px,-20px)}75%{transform:translate(-12px,-8px)}100%{transform:translate(0,0)}}
.cine-giant{position:absolute;z-index:2;left:0;right:0;top:16vh;text-align:center;font:800 clamp(64px,13vw,190px)/1 system-ui;letter-spacing:.04em;color:transparent;-webkit-text-stroke:1px rgba(245,214,123,.34);white-space:nowrap;pointer-events:none;will-change:transform,opacity}
.cine-rail{position:absolute;z-index:4;right:26px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:16px;align-items:center}
.cine-rail i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.32);transition:all .4s}.cine-rail i.on{background:#f5d67b;box-shadow:0 0 16px #d4af37;transform:scale(1.7)}
.cine-rail b{writing-mode:vertical-rl;color:rgba(245,214,123,.85);font:700 10px system-ui;letter-spacing:.4em}
@media(max-width:700px){.cine-rail{right:12px}.cine-giant{top:12vh}}
`;document.head.appendChild(st);
var scene=document.querySelector('.cine-scene');if(!scene)return;
var sticky=scene.querySelector('.cine-sticky');
var srcs=[].slice.call(document.querySelectorAll('video')).filter(function(v){return !v.closest('.cine-scene')&&(v.currentSrc||v.src||v.querySelector('source'));});
var vids=[];
for(var i=0;i<3;i++){var s=srcs[Math.min(i,srcs.length-1)];if(!s)break;
var v=document.createElement('video');v.className='cine-vid';v.muted=true;v.loop=true;v.playsInline=true;v.preload='auto';v.setAttribute('aria-hidden','true');
var url=s.currentSrc||s.src||(s.querySelector('source')||{}).src;if(url)v.src=url;
if(s.poster)v.poster=s.poster;sticky.insertBefore(v,sticky.firstChild);vids.push(v);}
var grade=document.createElement('div');grade.className='cine-grade';sticky.appendChild(grade);
var grain=document.createElement('div');grain.className='cine-grain';sticky.appendChild(grain);
var giant=document.createElement('div');giant.className='cine-giant';giant.textContent='ZEPHYRUS';sticky.appendChild(giant);
var rail=document.createElement('div');rail.className='cine-rail';rail.innerHTML='<b>MAA \u2192 DXB</b><i></i><i></i><i></i>';sticky.appendChild(rail);
var dots=rail.querySelectorAll('i');
function cl(x){return Math.max(0,Math.min(1,x))}function sg(p,a,b){return cl((p-a)/(b-a))}
var lastY=scrollY,vel=0,tick=false;
function upd(){tick=false;var vh=innerHeight,r=scene.getBoundingClientRect();
var p=cl(-r.top/Math.max(scene.offsetHeight-vh,1));
vel=vel*.82+Math.abs(scrollY-lastY)*.18;lastY=scrollY;
var zoom=1+Math.min(vel,60)/900;
var ps=[sg(p,0,.34),sg(p,.33,.67),sg(p,.66,1)];
vids.forEach(function(v,i){var fade=i===0?1-sg(p,.30,.42):i===1?sg(p,.30,.42)*(1-sg(p,.63,.75)):sg(p,.63,.75);
v.style.opacity=fade;v.style.transform='scale('+((1.18-ps[i]*.18)*zoom)+') translateY('+((ps[i]-.5)*-30)+'px)';
if(fade>0.02){if(v.paused)v.play().catch(function(){});
if(v.duration&&isFinite(v.duration)){var target=ps[i]*(v.duration-.08);
if(Math.abs(v.currentTime-target)>0.45){try{v.currentTime=target;}catch(e){}}
v.playbackRate=Math.max(.35,Math.min(2.4,.55+vel/26));}}
else if(!v.paused)v.pause();});
dots.forEach(function(d,i){d.classList.toggle('on',p>=i/3&&p<(i+1)/3||(i===2&&p>=.99));});
giant.style.transform='translateX('+((p-.5)*-14)+'vw)';giant.style.opacity=.25+Math.sin(p*Math.PI)*.75;
giant.textContent=p<.34?'DEPARTURE':p<.67?'THE CABIN':'DUBAI';}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});
addEventListener('resize',upd);upd();setTimeout(upd,600);
}catch(e){}})();

/* BEYOND EXPECTATIONS v3: private intro, gold cursor aura, magnetic CTAs,
   private-viewing end card, stronger no-seat-selection copy. */
(function(){try{
function seatFix(){document.querySelectorAll('h1').forEach(function(h){h.innerHTML=h.innerHTML.replace(/seat/gi,'charter');});
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
while(n=w.nextNode()){var t=n.nodeValue;if(!/seat/i.test(t))continue;
n.nodeValue=t.replace(/Your seat is already warm/gi,'Your charter is already waiting')
.replace(/Seat: tap a seat in the cabin above/gi,'Cabin: the whole aircraft is yours')
.replace(/tap a seat/gi,'explore the cabin').replace(/Choose in AR/gi,'Whole aircraft')
.replace(/^Seat$/,'Cabin').replace(/window seat is every seat/gi,'whole cabin is yours');}}
seatFix();setTimeout(seatFix,900);setTimeout(seatFix,3000);
var st=document.createElement('style');st.textContent=`
#cineIntro{position:fixed;inset:0;z-index:10001;background:#030303;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;transition:opacity .8s ease,visibility .8s}
#cineIntro.done{opacity:0;visibility:hidden}#cineIntro .z{font:italic 600 clamp(44px,8vw,96px) Georgia,serif;color:#f5d67b;letter-spacing:.06em}
#cineIntro .s{color:rgba(255,255,255,.75);font:700 11px system-ui;letter-spacing:.5em}
#cineIntro .line{width:min(340px,70vw);height:1px;background:rgba(212,175,55,.25);overflow:hidden}#cineIntro .line i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8a6a1c,#f5d67b);transition:width 1.15s ease}
#cineAura{position:fixed;width:420px;height:420px;border-radius:50%;pointer-events:none;z-index:1;background:radial-gradient(circle,rgba(212,175,55,.14),transparent 62%);transform:translate(-50%,-50%);mix-blend-mode:screen}
.cine-end{position:relative;z-index:2;background:linear-gradient(180deg,#050505,#120d04 55%,#050505);border-block:1px solid rgba(212,175,55,.45);padding:84px 6vw;text-align:center;color:#fff}
.cine-end small{color:#f5d67b;letter-spacing:.42em;font:700 11px system-ui}.cine-end h2{font:italic 600 clamp(38px,6vw,72px)/1.05 Georgia,serif;margin:16px auto;max-width:900px}
.cine-end p{color:rgba(255,255,255,.78);max-width:680px;margin:0 auto 30px;line-height:1.65}
.cine-end a{display:inline-block;margin:6px;padding:16px 30px;border-radius:999px;background:linear-gradient(135deg,#f5d67b,#b98a24);color:#171106;font:800 14px system-ui;text-decoration:none;box-shadow:0 18px 44px rgba(212,175,55,.28)}
.cine-end a.ghost{background:transparent;color:#f5d67b;border:1px solid rgba(212,175,55,.65);box-shadow:none}
.cine-mag{transition:transform .25s ease}
@media(pointer:coarse){#cineAura{display:none}}
`;document.head.appendChild(st);
if(!sessionStorage.getItem('cineIntro')){sessionStorage.setItem('cineIntro','1');
var intro=document.createElement('div');intro.id='cineIntro';
intro.innerHTML='<div class="z">Zephyrus</div><div class="s">PRIVATE AVIATION \u00b7 CHENNAI \u2192 DUBAI</div><div class="line"><i></i></div>';
document.body.appendChild(intro);requestAnimationFrame(function(){intro.querySelector('i').style.width='100%';});
setTimeout(function(){intro.classList.add('done');setTimeout(function(){intro.remove();},900);},1350);}
var aura=document.createElement('div');aura.id='cineAura';document.body.appendChild(aura);
addEventListener('pointermove',function(e){aura.style.left=e.clientX+'px';aura.style.top=e.clientY+'px';},{passive:true});
document.querySelectorAll('a[href^="aircraft.html"],a[href*="wa.me"]').forEach(function(a){a.classList.add('cine-mag');
a.addEventListener('pointermove',function(e){var b=a.getBoundingClientRect();a.style.transform='translate('+((e.clientX-b.left-b.width/2)*.14)+'px,'+((e.clientY-b.top-b.height/2)*.22)+'px)';});
a.addEventListener('pointerleave',function(){a.style.transform='';});});
var scene=document.querySelector('.cine-scene');
if(scene){var end=document.createElement('section');end.className='cine-end';
end.innerHTML='<small>THE ZEPHYRUS PRIVATE VIEWING</small><h2>Don\u2019t compare charters. Experience yours.</h2>'
+'<p>Walk the cabin in AR, see the honest rupee price live, and let Manoj Kumar\u2019s desk confirm your sector on WhatsApp \u2014 the whole aircraft, your schedule, Chennai to Dubai and beyond.</p>'
+'<a href="https://wa.me/918344999680?text=Hello%20Zephyrus%2C%20I%20would%20like%20a%20private%20viewing%20and%20charter%20quote." target="_blank" rel="noopener">Request private viewing \u2192</a>'
+'<a class="ghost" href="#fleet">Explore the 10 aircraft</a>';
var mq=document.querySelector('.cine-marquee');(mq||scene).after(end);}
}catch(e){}})();
