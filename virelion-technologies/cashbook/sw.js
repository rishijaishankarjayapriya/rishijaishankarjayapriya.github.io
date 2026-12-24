/* CashBook Sound Box persist1 service worker: fresh HTML always, old caches purged. */
const CACHE='cashbook-v1-persist1';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==self.location.origin)return;const fresh=e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')||u.pathname.endsWith('/sw.js');e.respondWith(fetch(e.request,{cache:fresh?'no-store':'no-cache'}).then(r=>{if(r.ok&&!fresh){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request)));});
