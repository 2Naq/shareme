const CACHE_NAME = "shareme-tools-cache-v1.0.2";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest-tools.json",
  "./web-app-manifest-192x192.png",
  "./web-app-manifest-512x512.png",
  "./favicon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }),
  );
});

// Listen for SKIP_WAITING message from the client (user clicked "Update now")
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cache) => {
            if (cache !== CACHE_NAME) {
              return caches.delete(cache);
            }
          }),
        );
      })
      .then(() => self.clients.claim()),
  );
});

function isDevOrUnsupportedUrl(url) {
  if (url.protocol !== "http:" && url.protocol !== "https:") return true;
  if (url.origin !== self.location.origin) return true;
  return (
    url.pathname.includes("/@vite/") ||
    url.pathname.includes("/@react-refresh") ||
    url.pathname.includes("/src/") ||
    url.pathname.includes("/node_modules/") ||
    url.pathname.endsWith("/sw.js") ||
    url.searchParams.has("t")
  );
}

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

  // Bỏ qua chrome-extension://, cross-origin và module dev của Vite
  if (isDevOrUnsupportedUrl(url)) {
    return;
  }

  const accept = event.request.headers.get("accept") || "";
  const isHtml = event.request.mode === "navigate" || accept.includes("text/html");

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
          const shouldCache =
            url.pathname.match(
              /\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|json)$/,
            ) ||
            url.search.includes("utm_source=pwa") ||
            isHtml;

          if (shouldCache) {
            safeCachePut(event.request, networkResponse);
          }
          return networkResponse;
        })
        .catch(async () => {
          if (isHtml) {
            return (await caches.match("./")) || Response.error();
          }
          return Response.error();
        });
    }),
  );
});
