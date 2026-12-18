/* Funciona sem rede com a última versão guardada; os dados vêm sempre frescos quando há rede. */
const V = 'acp-20261218160936';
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
  const tv = /^[\w-]{11}$/.test(m.v || '');
  e.waitUntil(self.registration.showNotification(m.t || 'O Atlético joga em casa 🏀', {body: m.b || 'Vê os jogos na app.', icon: 'icons/icon-192.png', badge: 'icons/aviso-96.png', tag: m.g || 'jogo', lang: 'pt',
    data: {u: m.u || './#hoje', v: tv ? m.v : '', i: +m.i || 0}, actions: tv ? [{action: 'direto', title: m.a || 'Ver em direto'}] : []}));
});
/* Para onde leva o toque: a app; ou a transmissão no YouTube, se o aviso a traz e o jogo está a dar
   (de 40 minutos antes a 2 h 30 depois da hora) ou se tocaram no botão «Ver em direto» (Android). */
function destino(d, acao, agora) {
  const yt = d && /^[\w-]{11}$/.test(d.v || '') ? 'https://www.youtube.com/watch?v=' + d.v : '';
  if (yt && (acao === 'direto' || (d.i && agora >= d.i - 40 * 6e4 && agora <= d.i + 150 * 6e4))) return {fora: yt};
  let u = new URL('./#hoje', self.registration.scope);
  try { const x = new URL(d.u, self.registration.scope); if (x.origin === location.origin) u = x; } catch (err) {}
  return {app: u.href};
}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const para = destino(e.notification.data || {}, e.action, Date.now());
  if (para.fora) return e.waitUntil(self.clients.openWindow(para.fora));
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow(para.app)));
});
