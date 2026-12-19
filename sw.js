// Service worker do HUB PROEX: deixa o app instalável e abre a casca mesmo sem rede.
// Estratégia: páginas e arquivos da casca vêm da rede quando possível e ficam em cache;
// sem rede, usa o cache. A API nunca é guardada em cache (dados sempre atuais).
const CACHE = 'hub-proex-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './logo-proex.png']),
    ),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Não guarda chamadas à API nem de outros domínios.
  if (url.origin !== self.location.origin || url.pathname.includes('/offerings') || url.pathname.includes('/catalog')) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        const copia = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copia));
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))),
  );
});
