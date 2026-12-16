const CACHE_NAME = "shareme-docs-cache-1797434948697";
const ASSETS_TO_CACHE = [
  "/shareme/",
  "/shareme/index.html",
  "/shareme/manifest-all.json",
  "/shareme/manifest-docs.json",
  "/shareme/web-app-manifest-192x192.png",
  "/shareme/web-app-manifest-512x512.png",
  "/shareme/favicon-96x96.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cache) => {
            if (cache !== CACHE_NAME) {
              console.log("[Docs SW] Deleting old cache:", cache);
              return caches.delete(cache);
            }
          }),
        );
      })
      .then(() => self.clients.claim()),
  );
});

function safeCachePut(request, response) {
  if (!response || response.status !== 200 || response.type !== "basic") {
    return;
  }
  const copy = response.clone();
  caches
    .open(CACHE_NAME)
    .then((cache) => cache.put(request, copy))
    .catch(() => {});
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  let url;
  try {
    url = new URL(event.request.url);
  } catch {
    return;
  }

  // Only cache same-origin http(s) requests (ignores chrome-extension://, ws://, cross-origin)
  if (
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  // Do not intercept tools, dev HMR chunks, or sw.js itself
  if (
    url.pathname.includes("/shareme/tools/") ||
    url.pathname.includes("hot-update") ||
    url.pathname.includes("__webpack_hmr") ||
    url.pathname.endsWith("/sw.js")
  ) {
    return;
  }

  const accept = event.request.headers.get("accept") || "";
  const isHtmlRequest =
    event.request.mode === "navigate" || accept.includes("text/html");

  // 1. Network-First Strategy for HTML Navigation pages
  if (isHtmlRequest) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          safeCachePut(event.request, networkResponse);
          return networkResponse;
        })
        .catch(async () => {
          const cachedResponse = await caches.match(event.request);
          if (cachedResponse) return cachedResponse;
          return (await caches.match("/shareme/")) || Response.error();
        }),
    );
    return;
  }

  // 2. Stale-While-Revalidate Strategy for Static Assets
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request)
          .then((networkResponse) => safeCachePut(event.request, networkResponse))
          .catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          safeCachePut(event.request, networkResponse);
          return networkResponse;
        })
        .catch(() => Response.error());
    }),
  );
});
