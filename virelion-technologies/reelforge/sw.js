/* ReelForge azfix17 service worker: HTML always fresh (no-store),
   old caches purged, SKIP_WAITING message honoured. */
const CACHE='reelforge-v17-azfix17';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('message',e=>{
 if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting();
});
self.addEventListener('activate',e=>{e.waitUntil(
 caches.keys()
  .then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim())
);});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 const isPage=e.request.mode==='navigate'||url.pathname.endsWith('/')||
  /\/(index|privacy)\.html$/.test(url.pathname)||url.pathname.endsWith('/sw.js');
 if(isPage){
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{
   const c=r.clone();
   caches.open(CACHE).then(x=>x.put(e.request,c)).catch(()=>{});
   return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
  return;
 }
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{
  const c=r.clone();
  caches.open(CACHE).then(x=>x.put(e.request,c)).catch(()=>{});
  return r;
 }).catch(()=>caches.match(e.request)));
});
