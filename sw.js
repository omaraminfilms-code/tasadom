// Keeps the whole game on the phone, so it opens without internet after the first visit.
const V = 'tasadom-ea2c087ed5', FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tasadom-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// The game page comes from the network when it answers quickly, so updates show on the first open; otherwise from the phone.
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.url.includes('/login.html')) return;
  const saved = () => caches.match(r.mode === 'navigate' ? './index.html' : r, { ignoreSearch: true });
  if (r.mode !== 'navigate') return e.respondWith(saved().then(x => x || fetch(r)));
  const net = fetch(r.url, { cache: 'no-cache' }).then(async x => { if (x.ok) { const c = await caches.open(V); await Promise.all([c.put('./', x.clone()), c.put('./index.html', x.clone())]); } return x; });
  e.waitUntil(net.catch(() => { }));
  e.respondWith(Promise.race([net.then(x => x.ok ? x : saved()), new Promise(k => setTimeout(k, 3500))]).catch(() => null).then(async x => x || await saved() || net));
});
