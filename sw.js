/* Raise VER with every release. */
const VER = 'v0.12', NAME = 'farfour-house-' + VER;
const CORE = ['./', 'index.html', 'manifest.json', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(NAME).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil((async () => {
  // The stories and other sites share this address, so remove only this game's old copies.
  for (const n of await caches.keys()) if (n.startsWith('farfour-house-') && n !== NAME) await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/stats.html')) return;
  const fresh = fetch(e.request, { cache: 'no-cache' }).then(async r => {
    if (r.ok && r.type === 'basic') await (await caches.open(NAME)).put(u.origin + u.pathname, r.clone());
    return r;
  });
  const saved = () => caches.open(NAME).then(c => c.match(u.origin + u.pathname));
  if (u.searchParams.has('v')) e.respondWith(fresh.catch(async () => (await saved()) || Response.error()));
  else { e.waitUntil(fresh.catch(() => {})); e.respondWith(saved().then(r => r || fresh)); }
});
