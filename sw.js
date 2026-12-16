const CACHE_NAME = 'ramps-dateapp-v2';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon.png.png'
];

// 1. Install & Cache (Offline Support)
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

// 2. Activate & Old Cache Cleanup
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 3. Smart Fetch Logic (Has Logic - Firebase बिना रुकावट चलेगा)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        const clone = networkRes.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return networkRes;
      })
      .catch(() => caches.match(event.request).then((res) => res || caches.match('./index.html')))
  );
});

// 4. Background Sync (इंटरनेट लौटते ही सिंक के लिए)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-messages') {
    event.waitUntil(Promise.resolve());
  }
});

// 5. Periodic Sync (बैकग्राउंड में ऐप फ्रेश रखने के लिए)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'update-app-content') {
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) => cache.add('./index.html')).catch(() => {})
    );
  }
});

// 6. Push Notifications (मैसेज अलर्ट के लिए)
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.text() : 'Ramps DateApp पर नया प्राइवेट मैसेज आया है!';
  event.waitUntil(
    self.registration.showNotification('❤️ Ramps DateApp', {
      body: data,
      icon: './icon.png.png',
      badge: './icon.png.png'
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow('./'));
});
