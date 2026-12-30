// الشبكة أولاً ليصل كل تحديث، والنسخة المحفوظة عند انقطاع الإنترنت.
const CACHE = "agoranai-exam-trainer-v1";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // التسجيل الصوتي لا يتغير أبداً لأن اسمه بصمة نصه، فالمحفوظ أولاً
    if (/\/audio\/\w+\.mp3$/.test(new URL(e.request.url).pathname)) {
      const hit = await cache.match(e.request); if (hit) return hit;
      const res = await fetch(e.request); if (res.status === 200) e.waitUntil(cache.put(e.request, res.clone())); return res;
    }
    try {
      const res = await fetch(e.request, { signal: AbortSignal.timeout(4000) });
      if (res.ok) e.waitUntil(cache.put(e.request, res.clone()));
      return res;
    } catch (err) {
      return (await cache.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" ? cache.match("./") : Response.error());
    }
  })());
});
