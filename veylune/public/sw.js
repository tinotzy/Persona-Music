/* Persona-Music service worker.
 * - Shell aplikasi & aset statis: cache.
 * - Respons API SaavnX (via /api/saavnx): network-first, fallback cache.
 * - URL audio TIDAK PERNAH di-cache (bersifat sementara).
 */
const VERSION = "v1";
const SHELL = `persona-music-shell-${VERSION}`;
const DATA = `persona-music-data-${VERSION}`;
const SHELL_URLS = ["/", "/search", "/library", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_URLS)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => ![SHELL, DATA].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

const isAudio = (req, url) =>
  req.destination === "audio" || req.destination === "video" || /\.(mp3|mp4|m4a|aac|ogg|opus|wav|flac)(\?|$)/i.test(url.pathname) || req.headers.has("range");

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (isAudio(req, url)) return; // biarkan browser menangani; tidak di-cache

  if (url.origin === self.location.origin && url.pathname.startsWith("/api/saavnx/")) {
    e.respondWith(
      fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(DATA).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req).then((hit) => hit || new Response(JSON.stringify({ error: "offline" }), { status: 503, headers: { "Content-Type": "application/json" } })))
    );
    return;
  }

  if (url.origin === self.location.origin) {
    if (req.mode === "navigate") {
      e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(req, copy)); return res; })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/"))));
      return;
    }
    if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
      e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(req, copy)); return res; })));
      return;
    }
    return;
  }

  // Gambar sampul lintas-origin: stale-while-revalidate
  if (req.destination === "image") {
    e.respondWith(caches.open(DATA).then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((res) => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
  }
});

self.addEventListener("message", (e) => {
  if (e.data === "clear-cache") {
    e.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))));
  }
});
