// Keeps the app itself working offline. Forecasts and reports are saved by the app.
const VERSION = 'floodsabi-next-v6';
const FILES = ['/', '/manifest.webmanifest', '/data/map.json', '/data/towns.json', '/data/baselines.json', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(FILES);
    // Next.js gives its scripts new names on every build, so read them from the page.
    const html = await (await cache.match('/')).text();
    const assets = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) ?? [])];
    await Promise.allSettled(assets.map((url) => cache.add(url)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('floodsabi-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const saved = () => cache.match(e.request.mode === 'navigate' ? '/' : e.request, { ignoreSearch: true });
    // Built files never change under the same name: the saved copy is always right.
    if (url.pathname.startsWith('/_next/static/')) {
      const hit = await saved();
      if (hit) return hit;
    }
    try {
      const res = await fetch(e.request, { signal: AbortSignal.timeout(6000) });
      if (res.ok) cache.put(e.request.mode === 'navigate' ? '/' : e.request, res.clone());
      return res;
    } catch { return (await saved()) ?? Response.error(); }
  })());
});
