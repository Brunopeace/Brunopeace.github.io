const CACHE_NAME = 'gerenciador-de-clientes-v60';
const urlsToCache = [
  '/',
  '/index.html',
  '/css/estilo.css',
  '/img/icon192.png',
  '/img/icon512.png',
  '/img/iconpadrao1024.png',
  '/javascript/script.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = request.url;

  // Nunca interceptar requisições não-GET nem serviços do Firebase/FCM/Realtime DB
  if (
    request.method !== 'GET' ||
    url.includes('fcm.googleapis.com') ||
    url.includes('fcmregistrations.googleapis.com') ||
    url.includes('firebaseinstallations.googleapis.com') ||
    url.includes('firebaseio.com') ||
    url.includes('googleapis.com')
  ) {
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).catch(() => {
        if (request.mode === 'navigate') {
          return caches.match('/index.html');
        }
      });
    })
  );
});