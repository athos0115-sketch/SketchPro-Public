const CACHE_VERSION = 'quick-sketch-public-v1.0-darkroom';

const CACHE_ASSETS = [
  './',
  './index.html',
  './css/darkroom.css',
  './js/storage-local.js',
  './js/mobile-shell.js',
  './js/core-engine.js',
  './manifest.json',
  './icons/web/icon-192.png',
  './icons/web/icon-512.png',
  './icons/web/icon-maskable-512.png',
  './icons/web/apple-touch-icon.png',
  './icons/web/favicon-32.png',
  './icons/web/favicon-16.png',
  './icons/web/favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(CACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_VERSION).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(event.request, { ignoreSearch: true });
        if (cached) return cached;
        if (event.request.mode === 'navigate') {
          const appShell = await caches.match('./index.html');
          if (appShell) return appShell;
        }
        return Response.error();
      })
  );
});
