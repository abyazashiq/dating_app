/* Deliberately small: no runtime cache and no private data persistence. */
const CACHE_PREFIX = "common-ground-public-";
const CACHE = `${CACHE_PREFIX}v1`;
const PUBLIC_ASSETS = ["/offline.html", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon-maskable-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PUBLIC_ASSETS)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    // Even public HTML is never stored. Private navigation is network-only;
    // a failed request may show a generic page with no member state.
    event.respondWith(fetch(request, { cache: "no-store" }).catch(async () =>
      (await caches.match("/offline.html", { cacheName: CACHE })) ||
      new Response("You are offline. Reconnect to continue.", { status: 503, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } }),
    ));
    return;
  }
  if (!url.search && PUBLIC_ASSETS.includes(url.pathname) && !request.headers.has("RSC")) {
    event.respondWith(caches.match(request, { cacheName: CACHE }).then((cached) => cached || fetch(request)));
  }
  // API, RSC, auth, media and all non-allowlisted resources use browser network.
});
self.addEventListener("message", (event) => {
  if (event.data?.type === "CLEAR_APP_CACHES") {
    event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX)).map((key) => caches.delete(key)))));
  }
});
