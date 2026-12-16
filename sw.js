// Offline-Speicher für die Trainings-App. Mit Internet immer die neueste Fassung, ohne Internet die gespeicherte.
const CACHE = 'training-v3';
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
  if (e.request.mode === 'navigate') {
    // Seitenaufrufe nicht abfangen, solange Internet da ist – der Browser lädt die Seite selbst.
    // Nur ohne Verbindung die gespeicherte Seite zeigen.
    if (self.navigator && self.navigator.onLine === false) {
      e.respondWith(caches.match('./').then(hit => hit || caches.match('./index.html')).then(hit => hit || Response.error()));
    } else {
      e.waitUntil(fetch(url.href, { cache: 'no-cache' }).then(r => r.ok ? caches.open(CACHE).then(c => c.put('./', r)) : null).catch(() => {}));
    }
    return;
  }
  e.respondWith(
    fetch(url.href, { cache: 'no-cache' })
      .then(r => {
        if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || Response.error()))
  );
});
