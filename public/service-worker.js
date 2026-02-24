// Service Worker for PWA - Colony Complaints App
const CACHE_NAME = 'colony-complaints-v5'; // Increment version to force cache refresh
const urlsToCache = [
  '/',
  '/index.html',
  '/app.js',
  '/priority.js',
  '/styles.css',
  '/chart.min.js',
  '/firebase-config.js',
  '/icons.css',
  '/font-awesome.min.css',
  '/icon-256.png'
];

// Install event - cache files
self.addEventListener('install', event => {
  console.log('Service Worker: Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Service Worker: Caching files');
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean old caches
self.addEventListener('activate', event => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('Service Worker: Clearing old cache');
            return caches.delete(cache);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', event => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // Skip Firebase and external requests
  if (event.request.url.includes('firebasestorage') ||
      event.request.url.includes('googleapis') ||
      event.request.url.includes('gstatic')) {
    return;
  }

  // Network-first strategy for JS files to always get latest code
  const isJsFile = event.request.url.endsWith('.js') && !event.request.url.includes('chart.min.js');

  if (isJsFile) {
    event.respondWith(
      fetch(event.request)
        .then(fetchResponse => {
          // Clone the response before using it
          const responseToCache = fetchResponse.clone();

          // Update cache with new version
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
          });

          return fetchResponse;
        })
        .catch(() => {
          // Fallback to cache if offline
          return caches.match(event.request);
        })
    );
    return;
  }

  // Cache-first strategy for other resources
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version or fetch from network
        return response || fetch(event.request)
          .then(fetchResponse => {
            // Don't cache API calls
            if (event.request.url.includes('/api/')) {
              return fetchResponse;
            }

            // Cache new resources
            return caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, fetchResponse.clone());
                return fetchResponse;
              });
          });
      })
      .catch(() => {
        // Offline fallback
        if (event.request.destination === 'document') {
          return caches.match('/index.html');
        }
      })
  );
});

// Background sync for offline data
self.addEventListener('sync', event => {
  if (event.tag === 'sync-complaints') {
    console.log('Service Worker: Background sync triggered');
    event.waitUntil(syncComplaints());
  }
});

async function syncComplaints() {
  // This will be triggered when connection is restored
  console.log('Service Worker: Syncing complaints...');
  // The main app will handle actual sync
}

// Push notifications (future feature)
self.addEventListener('push', event => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'Colony Complaints';
  const options = {
    body: data.body || 'New notification',
    icon: '/icon-256.png',
    badge: '/icon-256.png',
    vibrate: [200, 100, 200]
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

console.log('Service Worker: Loaded');
