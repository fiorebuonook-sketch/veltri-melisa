// Permite instalar la app en el celular y abrirla sin conexión.
const CACHE = 'veltri-v8';
const CORE = ['./', './index.html', './melisa.jpg', './manifest.json?v=3', './icon-192.png?v=3', './icon-512.png?v=3', './favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Primero intenta internet (para tener siempre la última versión); si no hay, usa lo guardado.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  if (new URL(req.url).origin !== location.origin && !req.url.includes('cdn.jsdelivr') && !req.url.includes('fonts.g')) return; // la sincronización va directo

  e.respondWith(
    fetch(req).then(res => {
      if (res.ok && new URL(req.url).origin === location.origin && !req.url.endsWith('.mp4')) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
