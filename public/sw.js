// Minimal Service Worker for PWA install prompt
const CACHE_NAME = 'satori-grok-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Basic network-first for now (we can improve later)
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});
