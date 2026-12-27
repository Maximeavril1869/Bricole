/* Service worker Bricole : précache + stale-while-revalidate. */
const VERSION = 'v1.4.0';
const CACHE = 'bricole-' + VERSION;
/*LISTE*/const ASSETS = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/app.js', 'js/arbre.js', 'js/dessin.js', 'js/engin.js', 'js/niveaux.js', 'js/physique.js', 'js/route.js', 'js/son.js', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png'];/*FIN*/
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('bricole-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' }).then((r) => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
