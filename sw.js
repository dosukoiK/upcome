'use strict';

const scope = self.registration.scope;
const prefix = 'karakuri-fort:' + scope + ':';
const cacheName = prefix + 'v42';
const files = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const urls = new Set(files.map(file => new URL(file, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...urls].map(url => new Request(url, { cache: 'reload', redirect: 'error' })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate' && [scope, new URL('index.html', scope).href].includes(url.origin + url.pathname)) {
    event.respondWith(fetch(request).catch(async () => (await caches.match(scope, { cacheName })) ?? Response.error()));
  } else if (urls.has(url.href)) {
    event.respondWith((async () => (await caches.match(request, { cacheName })) ?? fetch(request))());
  }
});
