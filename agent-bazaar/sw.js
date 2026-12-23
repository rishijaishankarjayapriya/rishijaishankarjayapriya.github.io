const CACHE = 'agent-bazaar-v20-virelion3';
const ASSETS = ['./?v=virelion3','index.html?v=virelion3','styles.css?v=virelion3','core.js?v=virelion3','app.js?v=virelion3','manifest.webmanifest?v=virelion3','icon.svg?v=virelion3','https://rishijaishankarjayapriya.github.io/virelion-technologies/assets/virelion-logo.svg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const networkFirst = e.request.mode === 'navigate' || /\.(?:html|css|js)$/.test(url.pathname);
  if (networkFirst) {
    e.respondWith(fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('index.html?v=virelion3'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  })));
});
