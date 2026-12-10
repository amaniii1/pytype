/*
 * Service worker: lets PyType open without internet once it has been visited.
 *
 * Strategy: "network first". When online you always get the newest files (so your
 * edits on GitHub show up straight away). Each file is also saved in a cache, which
 * is used when you are offline.
 *
 * If you add a new file to the app, add it to FILES below.
 * The cache name comes from APP_VERSION in js/version.js, so each new version
 * replaces the old saved copy automatically.
 */
importScripts("js/version.js");
const VERSION = "pytype-" + APP_VERSION;
const FILES = [
  "./",
  "index.html",
  "css/style.css",
  "data/levels.js",
  "data/codelab.js",
  "js/version.js",
  "js/keyboard.js",
  "js/sound.js",
  "js/stats.js",
  "js/store.js",
  "js/lab.js",
  "js/app.js",
  "js/py-worker.js",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  // delete caches from older versions
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== location.origin && !isFont) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok || res.type === "opaque") {
          const copy = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html")))
  );
});
