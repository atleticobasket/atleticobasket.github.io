/* Funciona sem rede com a última versão guardada; os dados vêm sempre frescos quando há rede. */
const V = 'acp-20261218100908';
const BASE = ['./', 'index.html', 'app.js', 'fb.js', 'instalar.js', 'avisos.js', 'manifest.webmanifest', 'img/emblema.png', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'data/jogos.js', 'data/patrocinios.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});
/* Avisos de dia de jogo */
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch (err) {}
  e.waitUntil(self.registration.showNotification(m.t || 'O Atlético joga em casa 🏀', {body: m.b || 'Vê os jogos na app.', icon: 'icons/icon-192.png', badge: 'icons/aviso-96.png', tag: m.g || 'jogo', lang: 'pt', data: {u: m.u || './#hoje'}}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  let u = new URL('./#hoje', self.registration.scope);
  try { const x = new URL(e.notification.data.u, self.registration.scope); if (x.origin === location.origin) u = x; } catch (err) {}
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow(u.href)));
});
