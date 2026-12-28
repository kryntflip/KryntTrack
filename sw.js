/* KRYNTTRACK - OFFLINE CACHE FOR USER-SUPPLIED LOCAL APP LOGOS */
'use strict';

const LOGO_CACHE = 'krynttrack-local-logos-v4';
const LOCAL_LOGOS = [
  './assets/logos/gcash.png',
  './assets/logos/gotyme.png',
  './assets/logos/maya.png',
  './assets/logos/palawanpay.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(LOGO_CACHE);
    await cache.addAll(LOCAL_LOGOS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('krynttrack-') && key !== LOGO_CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;
  if (!LOCAL_LOGOS.some(path => new URL(path, self.registration.scope).pathname === requestUrl.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(LOGO_CACHE);
    const cached = await cache.match(event.request);
    if (cached) return cached;
    const response = await fetch(event.request);
    if (response && response.ok) await cache.put(event.request, response.clone());
    return response;
  })());
});
