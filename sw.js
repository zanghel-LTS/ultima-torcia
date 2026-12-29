// Offline play. With a connection the newest files are always used; without one (or when it is very slow), the last copy.
const CACHE = 'ultimatorcia', FILES = ['./', 'index.html', 'content.js', 'engine.js', 'ui.js', 'art.js', 'sound.js', 'delius.woff2', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!saved) return fresh;
    return Promise.race([fresh.catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), 4000))]);
  })());
});
