/* ReelForge nologin1 service worker: HTML always fresh from network,
   never cached, never served stale. Fetch by URL (not the navigate
   request, whose cache mode can throw and silently fall back to the
   HTTP cache = previous build). Old caches purged, SKIP_WAITING. */
const CACHE='reelforge-v24-nologin1';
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
  e.respondWith(
   fetch(url.href,{cache:'no-store',credentials:'same-origin'})
    .catch(()=>caches.match(e.request))
  );
  return;
 }
 e.respondWith(fetch(url.href,{cache:'no-cache',credentials:'same-origin'}).then(r=>{
  if(r&&r.ok&&url.origin===self.location.origin){
   const c=r.clone();
   caches.open(CACHE).then(x=>x.put(e.request,c)).catch(()=>{});
  }
  return r;
 }).catch(()=>caches.match(e.request)));
});
