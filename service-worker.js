const CACHE_VERSION = 'v11'; // Incremented version to ensure the new SW is installed.
const STATIC_CACHE = `static-cache-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `dynamic-cache-${CACHE_VERSION}`;

// The core files that constitute the "app shell".
const APP_SHELL = [
    './',
    './index.html',
    './manifest.json'
];

// On install, cache the app shell.
self.addEventListener('install', event => {
    console.log(`[SW] Install event for version ${CACHE_VERSION}`);
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('[SW] Caching App Shell');
                return cache.addAll(APP_SHELL);
            })
            .catch(error => {
                console.error('[SW] Failed to cache app shell:', error);
            })
    );
    self.skipWaiting();
});

// On activation, clean up old caches.
self.addEventListener('activate', event => {
    console.log(`[SW] Activate event for version ${CACHE_VERSION}`);
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.filter(key => key !== STATIC_CACHE && key !== DYNAMIC_CACHE)
                    .map(key => {
                        console.log(`[SW] Deleting old cache: ${key}`);
                        return caches.delete(key);
                    })
            );
        }).then(() => {
            return self.clients.claim();
        })
    );
});

// On fetch, apply caching strategies.
self.addEventListener('fetch', event => {
    const { request } = event;

    // For navigation requests (loading the app's HTML), use a Network-first strategy.
    // This ensures the user always gets the latest version of the app shell if they are online.
    // If the network request fails (e.g., they are offline), it serves the cached version.
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(() => {
                // The fetch failed, likely due to being offline. Serve the cached index.html.
                return caches.match('./index.html');
            })
        );
        return;
    }

    // For all other requests (assets, API calls), use a "cache-first, then network" strategy.
    // This provides the best performance for static assets.
    event.respondWith(
        caches.match(request).then(cachedResponse => {
            // If we have a cached response, return it.
            if (cachedResponse) {
                return cachedResponse;
            }

            // Otherwise, fetch from the network.
            return fetch(request).then(networkResponse => {
                // We don't want to cache everything.
                // Exclude unsuccessful responses and API calls.
                if (
                    !networkResponse ||
                    networkResponse.status !== 200 ||
                    request.url.includes('generativelanguage')
                ) {
                    return networkResponse;
                }

                // If it's a valid resource, cache it for next time.
                const responseToCache = networkResponse.clone();
                caches.open(DYNAMIC_CACHE).then(cache => {
                    cache.put(request, responseToCache);
                });
                
                return networkResponse;
            });
        })
    );
});