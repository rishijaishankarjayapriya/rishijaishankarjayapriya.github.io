const C="kadaimate-app-v26-virelion-logopng1-persist1";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(["./","./index.html","./manifest.webmanifest","./icon.svg","./virelion-logo.svg"].map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 if(r.mode==="navigate"){e.respondWith((async()=>{const cache=await caches.open(C);try{const fresh=await Promise.race([fetch(r),new Promise((_,rej)=>setTimeout(rej,2500))]);if(fresh&&fresh.ok)cache.put("./index.html",fresh.clone());return fresh}catch(_){return (await cache.match("./index.html"))||fetch(r)}})());return}
 e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))});
