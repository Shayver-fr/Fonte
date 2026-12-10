/* FONTE — service worker
   Garde une copie de l'appli sur le téléphone pour qu'elle s'ouvre sans connexion.
   Tes séances ne passent jamais par ici : elles restent dans le stockage local de l'appli.
   Pour publier une mise à jour, change VERSION : le téléphone la télécharge et propose « Recharger ». */
const VERSION = "4.1.0";
const CACHE = "fonte-" + VERSION;
const ASSETS = [
  "./", "./index.html", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./icon-maskable.png", "./apple-touch-icon.png", "./favicon-32.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(u => new Request(u, {cache: "reload"})))));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("fonte-") && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// La page demande d'activer la nouvelle version quand tu touches « Recharger »
self.addEventListener("message", event => {
  if (event.data === "skipWaiting") self.skipWaiting();
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    event.respondWith(caches.match("./index.html").then(r => r || fetch(req)));
    return;
  }
  event.respondWith(caches.match(req, {ignoreSearch: true}).then(r => r || fetch(req)));
});
