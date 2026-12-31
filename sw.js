const CACHE_NAME = "ecos-do-vazio-v9";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./analytics.js",
  "./store.js",
  "./audio.js",
  "./game.js",
  "./manifest.json",
  "./icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith("/api/")) return; // Never cache payment API
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
