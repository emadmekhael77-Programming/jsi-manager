// Offline cache for JSI Manager. Bump VERSION on every release.
const VERSION = "jsi-v1.10.0";
const FILES = ["./", "index.html", "styles.css", "app.js", "pdf.js", "gmail.js", "prices.js", "vendor/xlsx.full.min.js", "manifest.webmanifest",
  "vendor/jspdf.umd.min.js", "vendor/jspdf.plugin.autotable.min.js",
  "fonts/Tajawal-Regular.ttf", "fonts/Tajawal-Bold.ttf", "fonts/Amiri-Regular.ttf", "fonts/Amiri-Bold.ttf",
  "img/logo.png", "img/logo-mail.png", "img/logo-pdf.jpg", "img/icon-192.png", "img/icon-512.png", "img/apple-touch-icon.png", "docs/JSI-Company-Profile.pdf", "docs/JSI-Project-References.pdf"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// network first (so updates arrive), cache fallback (so it works offline)
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then((r) => {
    const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))));
});
