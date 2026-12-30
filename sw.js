/* Offline support. The whole app is stored as one version, so files from two versions never mix.
   VERSION and SHELL are written by `npm run stamp`. Run it after changing any app file:
   without a new VERSION, phones that already have the app keep the old one. */
/* stamp:start */
const VERSION = "6b40853d3187";
const SHELL = [
  "index.html",
  "manifest.webmanifest",
  "assets/icons/icon-192.png",
  "assets/icons/icon-180.png",
  "src/styles/tailwind.css",
  "src/styles/app.css",
  "src/styles/fonts.css",
  "src/data/questions.js",
  "src/data/options.js",
  "src/data/notes.js",
  "src/data/extra-questions.js",
  "src/data/traps.js",
  "src/data/scenarios.js",
  "src/data/translations.js",
  "src/core/state.js",
  "src/core/schedule.js",
  "src/core/answers.js",
  "src/features/header.js",
  "src/features/crane-drawing.js",
  "src/features/quiz.js",
  "src/features/mock-exam.js",
  "src/features/training.js",
  "src/data/plain-language.js",
  "src/features/question-help.js",
  "src/core/audio.js",
  "src/data/oral-questions.js",
  "src/features/oral.js",
  "src/data/practical-stations.js",
  "src/features/final-exam.js",
  "src/features/last-night.js",
  "src/features/plan.js",
  "src/data/situations.js",
  "src/features/reference.js",
  "src/features/traps.js",
  "src/features/simulator.js",
  "src/features/numbers-sheet.js",
  "src/app.js",
  "assets/fonts/rubik-hebrew.woff2",
  "assets/fonts/rubik-arabic.woff2",
  "assets/fonts/rubik-latin.woff2",
  "assets/icons/icon-512.png"
];
/* stamp:end */
const SHELL_PREFIX = "agoranai-shell-", SHELL_CACHE = SHELL_PREFIX + VERSION;
/* The first release kept everything in this cache. The name stays, so recordings saved for offline use are not lost. */
const AUDIO_CACHE = "agoranai-exam-trainer-v1";
const isAudio = path => /\/audio\/(\w+\.mp3|list\.json)$/.test(path);
const ROOT = new URL("./", self.location).pathname;

self.addEventListener("install", e => e.waitUntil((async () => {
  const cache = await caches.open(SHELL_CACHE);
  await Promise.all(SHELL.map(async f => {
    const res = await fetch(`${f}?v=${VERSION}`, { cache: "reload" }); // past the CDN and browser caches
    if (!res.ok) throw new Error(`${f}: ${res.status}`);
    await cache.put(f, res);
  }));
  await self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith(SHELL_PREFIX) && name !== SHELL_CACHE) await caches.delete(name);
  const audio = await caches.open(AUDIO_CACHE);
  for (const req of await audio.keys()) if (!isAudio(new URL(req.url).pathname)) await audio.delete(req);
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(ROOT)) return;
  const file = url.pathname.slice(ROOT.length) || "index.html";
  if (SHELL.includes(file)) e.respondWith(fromShell(file, e.request));
  else if (isAudio(url.pathname)) e.respondWith(file.endsWith(".json") ? audioList(e.request) : recording(e.request));
});

async function fromShell(file, request) {
  return await (await caches.open(SHELL_CACHE)).match(file) || fetch(request);
}
/* A recording never changes: its name is a hash of its text. */
async function recording(request) {
  const cache = await caches.open(AUDIO_CACHE), hit = await cache.match(request.url);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.status === 200) await cache.put(request.url, res.clone());
  return res;
}
async function audioList(request) {
  const cache = await caches.open(AUDIO_CACHE);
  try {
    const res = await fetch(request);
    if (res.ok) await cache.put(request.url, res.clone());
    return res;
  } catch { return await cache.match(request.url) || Response.error(); }
}
