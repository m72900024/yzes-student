"use strict";
const CACHE = "yzes-student-20261017-header-v1";
const BASE = new URL("./", self.location);
const ROOT = BASE.pathname;
const FILES = ["", "index.html", "styles.css?v=accessible-20261007", "app.js?v=accessible-20261007", "pwa.js?v=20261007", "links.json", "manifest.json", "assets/pencil-atlas-clean.png", "assets/app-192.png", "assets/app-512.png", "assets/app-180.png"];
FILES.push("qr-share.css?v=20261017-header", "student-learning-qr.png", "share-qr.html");
const ALLOWED = new Set(FILES.map(file => new URL(file, BASE).href));
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...ALLOWED])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("yzes-student-") && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(ROOT) || !ALLOWED.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    try {
      const response = await fetch(event.request, { signal: controller.signal });
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      const cached = await cache.match(event.request);
      if (cached) return cached;
      throw error;
    } finally { clearTimeout(timeout); }
  })());
});
