const V = "ashmoor-v4";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "Reading-Room/", "Reading-Room/index.html"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && !k.startsWith("reading-room")).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  const fonts = u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com";
  if (u.origin !== location.origin && !fonts) return;
  const isPage = r.mode === "navigate" || u.pathname.endsWith("/") || u.pathname.endsWith(".html");
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === "opaque")) c.put(r, res.clone()); return res; });
    // pages: network first so updates show right away. Offline: the saved copy of that same page.
    if (isPage) return net.catch(() => hit || c.match(u.pathname.indexOf("/Reading-Room/") >= 0 ? "Reading-Room/index.html" : "index.html"));
    return hit || net.catch(() => hit);
  }));
});
