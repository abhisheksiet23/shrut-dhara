const cacheName = 'shrut-transport-lab-shell-v1';
const shell = ['/', '/lab.mjs', '/study.css', '/fixtures/manifest.json', '/fixtures/credits.txt'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)));
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !shell.includes(url.pathname)) {
    return;
  }

  event.respondWith(caches.open(cacheName).then(async cache =>
    await cache.match(url.pathname) ?? await fetch(event.request),
  ));
});
