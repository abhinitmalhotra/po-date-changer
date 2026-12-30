// Keeps a copy of the site on this device so it opens without internet.
// Online, the newest version is always used. Purchase orders are never stored here.
const CACHE = 'po-date-changer';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add(new Request('./', { cache: 'reload' }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  const fresh = fetch(e.request, { cache: 'no-cache' }).then(async (r) => {
    if (r.ok && !r.redirected) { const c = await caches.open(CACHE); await c.put('./', r.clone()); }
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  const slow = new Promise((ok) => setTimeout(ok, 4000)).then(() => caches.match('./')).then((r) => r || fresh);
  e.respondWith(Promise.race([fresh.then((r) => (r.ok ? r : caches.match('./').then((c) => c || r))), slow]).catch(async () => (await caches.match('./')) || Response.error()));
});
