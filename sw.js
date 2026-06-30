const CACHE_NAME = 'piano-alimentare-v10';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './css/style.css',
  './css/settings.css',
  './css/swap.css',
  './js/app.js',
  './js/data.js',
  './js/pdf-parser.js',
  './manifest.json',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200'
];

// Installazione
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(ASSETS_TO_CACHE);
      })
  );
});

// Attivazione
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch (strategia cache-first per offline)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Ritorna la risposta in cache se esiste
        if (response) {
          return response;
        }
        // Altrimenti fai la chiamata di rete
        return fetch(event.request);
      })
  );
});
