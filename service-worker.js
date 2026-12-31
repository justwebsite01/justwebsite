/**
 * Service Worker for Dhende Associates Website
 * Network-first navigation with cached offline fallback and cache-first assets.
 */

const CACHE_PREFIX = 'dhende-';
const CACHE_NAME = `${CACHE_PREFIX}v3`;
const OFFLINE_URL = new URL('./offline.html', self.registration.scope).href;

const CACHE_ASSETS = [
  './',
  './index.html',
  './criminal-law.html',
  './family-law.html',
  './cheque-bounce-lawyer-pune.html',
  './leave-license-service.html',
  './motor-accident-claim-estimator.html',
  './maharashtra-stampduty-estimator.html',
  './hindu-succession-share-calculator.html',
  './nia_138_limitation.html',
  './offline.html',
  './manifest.json',
  './service-worker-registration.js',
  './style.css',
  './stylemacpv4.css',
  './style-msdr.css',
  './favicon.png',
  './og-image.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        const assets = CACHE_ASSETS.map((asset) => new URL(asset, self.registration.scope).href);
        return cache.addAll(assets);
      })
      .then(() => self.skipWaiting())
      .catch((error) => {
        console.error('[Service Worker] Installation failed:', error);
        throw error;
      })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName.startsWith(CACHE_PREFIX) && cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
          return undefined;
        })
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const scopeUrl = new URL(self.registration.scope);

  if (
    request.method !== 'GET' ||
    url.origin !== scopeUrl.origin ||
    !url.pathname.startsWith(scopeUrl.pathname)
  ) {
    return;
  }

  if (request.headers.get('accept')?.includes('text/html')) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          try {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          } catch (error) {
            console.warn('[Service Worker] Failed to cache page:', request.url, error);
          }
        }
        return response;
      } catch (error) {
        console.warn('[Service Worker] Navigation fetch failed; using cached fallback:', request.url, error);
        const cachedResponse = await caches.match(request);
        if (cachedResponse) return cachedResponse;

        const offlineResponse = await caches.match(OFFLINE_URL);
        if (offlineResponse) return offlineResponse;

        return new Response('You are offline. Please try again when you have an internet connection.', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }

  if (url.pathname.endsWith('/analytics-events.js') || url.pathname.endsWith('/service-worker-registration.js')) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch (error) {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) return cachedResponse;
        return new Response('This analytics resource is unavailable.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }

  if (/\.(?:css|js|woff2?|ttf|otf|png|jpe?g|gif|webp|svg|ico|json)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cachedResponse = await caches.match(request);
      if (cachedResponse) return cachedResponse;

      try {
        const response = await fetch(request);
        if (response.ok) {
          try {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          } catch (error) {
            console.warn('[Service Worker] Failed to cache resource:', request.url, error);
          }
        }
        return response;
      } catch (error) {
        console.warn('[Service Worker] Failed to fetch:', request.url, error);
        return new Response('This resource is unavailable offline.', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
  }
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.action === 'clearCache') {
    event.waitUntil(
      caches.delete(CACHE_NAME).then(() => {
        if (event.ports[0]) {
          event.ports[0].postMessage({ success: true });
        }
      })
    );
  }
});
