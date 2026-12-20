/* Mi camino como app: primero la red (así siempre se ve la última versión) y, sin conexión, la copia guardada.
   Las llamadas al servidor (Apps Script, otro dominio) no pasan por aquí. */
const V = 'mi-camino-v1';
const SHELL = ['/', '/assets/style.css', '/assets/app.js', '/assets/data.js', '/assets/logo.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('/'))));
});
