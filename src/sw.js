/* Hors ligne. __FICHIERS__ et __CACHE__ sont remplis à la construction (vite.config.ts). */
const CACHE = '__CACHE__', FICHIERS = __FICHIERS__;
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('planner-2027') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* La page : le réseau d'abord, la copie sinon. Les fichiers : la copie d'abord, leur nom change à chaque version. */
  if (e.request.mode === 'navigate') {
    const accueil = u.pathname === new URL('./', location).pathname || u.pathname.endsWith('/index.html');
    e.respondWith(fetch(u.href, { cache: 'no-cache' }).then((r) => { if (r.ok && accueil) { const x = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put('./', x))); } return r; }).catch(() => caches.match(accueil ? './' : e.request, { ignoreSearch: true }).then((r) => r || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
