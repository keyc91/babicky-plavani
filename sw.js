// Offline support: answer from the saved copy at once, refresh it in the background.
// A new version therefore shows up the second time the app is opened after a push.
// Swims are in localStorage, which this file never touches.
const CACHE = "plavani";

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) =>
    c.addAll(["./", "index.html", "manifest.json", "icon.png", "fonts/regular.woff2", "fonts/regular-ext.woff2",
      "fonts/bold.woff2", "fonts/bold-ext.woff2"].map((u) => new Request(u, { cache: "no-cache" })))));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const fresh = fetch(url.href, { cache: "no-cache" }).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(url.href, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(url.href, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fresh));
});
