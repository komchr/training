// Offline-Speicher für die Trainings-App. Mit Internet immer die neueste Fassung, ohne Internet die gespeicherte.
const CACHE = 'training-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png',
  './fonts/barlow-latin-400-normal.woff2', './fonts/barlow-latin-600-normal.woff2',
  './fonts/barlow-semi-condensed-latin-600-normal.woff2', './fonts/barlow-semi-condensed-latin-700-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  // Eigene Anfrage nur über die Adresse bauen: Seitenaufrufe (mode "navigate") dürfen nicht mit Zusatzoptionen kopiert werden.
  const isPage = e.request.mode === 'navigate';
  e.respondWith(
    fetch(url.href, { cache: 'no-cache' })
      .then(r => {
        if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(isPage ? './' : e.request, copy)); }
        return r;
      })
      .catch(() => caches.match(isPage ? './' : e.request, { ignoreSearch: true })
        .then(hit => hit || caches.match('./index.html'))
        .then(hit => hit || Response.error()))
  );
});
