// Noted - service worker (modo app instalable y uso sin conexión)
const CACHE = "nudge-v1";
const ARCHIVOS = [
    "./",
    "index.html",
    "style.css",
    "app.js",
    "auth.js",
    "icon.svg",
    "manifest.json"
];

self.addEventListener("install", e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
    self.skipWaiting();
});

self.addEventListener("activate", e => {
    e.waitUntil(
        caches.keys()
            .then(claves => Promise.all(
                claves.filter(k => k !== CACHE).map(k => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

// Primero la red (para ver siempre la versión nueva); si no hay internet, lo guardado
self.addEventListener("fetch", e => {
    if (e.request.method !== "GET") return;
    const url = new URL(e.request.url);
    if (url.origin !== location.origin) return;

    e.respondWith(
        fetch(e.request)
            .then(resp => {
                const copia = resp.clone();
                caches.open(CACHE).then(c => c.put(e.request, copia));
                return resp;
            })
            .catch(() => caches.match(e.request))
    );
});
