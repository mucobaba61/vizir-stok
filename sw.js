const CACHE = 'vizir-stok-static-v1.1.0';

const ASSETS = [
  './',
  './index.html',
  './app.js',
  './barcode.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', e =>
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS.map(url =>
        new Request(url, {cache: 'reload'})
      )))
      .then(() => self.skipWaiting())
  )
);

self.addEventListener('activate', e =>
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k =>
          k.startsWith('vizir-stok-static-') && k !== CACHE
        ).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  )
);

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' ||
      new URL(e.request.url).origin !== self.location.origin) return;

  e.respondWith(caches.open(CACHE).then(async c => {
    let cached = await c.match(e.request);
    if (cached) return cached;
    try {
      return await fetch(e.request);
    } catch (err) {
      if (e.request.mode === 'navigate')
        return c.match('./index.html');
      throw err;
    }
  }));
});
