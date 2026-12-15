/* Funciona sem rede com a última versão guardada; os dados vêm sempre frescos quando há rede. */
const V = 'acp-20261215114152';
const BASE = ['./', 'index.html', 'app.js', 'fb.js', 'instalar.js', 'manifest.webmanifest', 'img/emblema.png', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'data/jogos.js', 'data/patrocinios.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});
