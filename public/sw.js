/*
 * Service Worker — فال الريان للأعراس
 * تخزين مؤقت (cache-first) لأصول المتجر المحلية فقط، مع تمرير مباشر لأي طلب خارجي
 * (Google Fonts / Tailwind / FontAwesome / Firebase) كي لا تتداخل مع مزامنة البيانات.
 */
const CACHE_NAME = "fal-alrayan-v1";

const CORE_ASSETS = [
  "index.html",
  "manifest.json",
  "images/icons/icon-192.png",
  "images/icons/icon-512.png",
  "images/icons/maskable-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // موارد خارجية: تمرير مباشر

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => caches.match("index.html"));
    })
  );
});
