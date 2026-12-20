const CACHE_NAME = "shareme-unified-cache-__SHAREME_BUILD_ID__";
const PRECACHE_ASSETS = [
  "/shareme/",
  "/shareme/docs",
  "/shareme/tools",
  "/shareme/blog",
  "/shareme/manifest-all.json",
  "/shareme/manifest-docs.json",
  "/shareme/manifest-tools.json",
  "/shareme/web-app-manifest-192x192.png",
  "/shareme/web-app-manifest-512x512.png",
  "/shareme/favicon-96x96.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const asset of PRECACHE_ASSETS) {
        try {
          await cache.add(asset);
        } catch {
          // Non-blocking precache for optional routes
        }
      }
    }),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((name) => {
            if (name !== CACHE_NAME) {
              return caches.delete(name);
            }
            return Promise.resolve(false);
          }),
        ),
      )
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

  // Strictly filter same-origin http/https only (per AGENTS.md Rule 2.B.7)
  if (
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  // Ignore dev/HMR resources, sw.js itself, and live version metadata
  if (
    url.pathname.includes("hot-update") ||
    url.pathname.includes("__webpack_hmr") ||
    url.pathname.includes("_next/webpack-hmr") ||
    url.pathname.endsWith("/sw.js") ||
    url.pathname.endsWith("/version.json")
  ) {
    return;
  }

  const accept = event.request.headers.get("accept") || "";
  const isHtmlRequest =
    event.request.mode === "navigate" || accept.includes("text/html");

  // 1. Network-First for HTML navigations (Docs, Blog, Tools)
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
          if (url.pathname.startsWith("/shareme/tools")) {
            const cachedTools = await caches.match("/shareme/tools");
            if (cachedTools) return cachedTools;
          }
          return (await caches.match("/shareme/")) || Response.error();
        }),
    );
    return;
  }

  // 2. Cache-First for immutable Next.js hashed chunks (`/_next/static/`)
  if (url.pathname.includes("/_next/static/")) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        return fetch(event.request)
          .then((networkResponse) => {
            safeCachePut(event.request, networkResponse);
            return networkResponse;
          })
          .catch(() => Response.error());
      }),
    );
    return;
  }

  // 3. Stale-While-Revalidate for images, static Orama index `/api/search`, manifests, etc.
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request)
          .then((networkResponse) =>
            safeCachePut(event.request, networkResponse),
          )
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
