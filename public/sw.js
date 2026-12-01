// Service worker de Kôrô : rend le site installable et affiche une page
// « Pas de connexion » au lieu d'une erreur quand le réseau tombe.
// Les pages ne sont pas mises en cache (contenu toujours à jour, comptes protégés).
const CACHE = "koro-v1";
const HORS_LIGNE = "/hors-ligne";
const A_GARDER = [HORS_LIGNE, "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(A_GARDER)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((cles) => Promise.all(cles.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match(HORS_LIGNE)));
    return;
  }
  const url = new URL(req.url);
  if (url.origin === self.location.origin && url.pathname.startsWith("/_next/static/")) {
    // Fichiers versionnés : servis depuis le cache s'ils y sont, sinon réseau puis mise en cache.
    e.respondWith(
      caches.match(req).then(
        (r) =>
          r ||
          fetch(req).then((rep) => {
            if (rep.ok) {
              const copie = rep.clone();
              caches.open(CACHE).then((c) => c.put(req, copie));
            }
            return rep;
          }),
      ),
    );
  }
});
