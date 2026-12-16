// Offline-Speicher abgeschaltet (16.12.2026): Er hat auf dem iPhone als Home-Bildschirm-App weiße Seiten verursacht.
// Diese Fassung fängt nichts ab, löscht den alten Speicher und meldet sich selbst ab.
// Workouts und Einstellungen liegen im Browser-Speicher (localStorage) und bleiben erhalten.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.map(k => caches.delete(k))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then(clients => clients.forEach(c => c.navigate(c.url)))
  );
});
