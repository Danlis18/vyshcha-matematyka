// Keeps the whole site on the device: fresh copy when online, saved copy when not.
const C = 'exam-2', FILES = ['./', 'plan.pdf', 'solutions.pdf', 'theory.pdf', 'train.pdf', 'tickets.pdf'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('exam-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' && !u.pathname.endsWith('.pdf') ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(C), saved = await c.match(key, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.status === 200) c.put(key, r.clone()); return r; });
    if (!saved) return net;
    net.catch(() => {});
    return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 2500))]);
  })());
});
