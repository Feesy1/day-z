'use strict';

// Registered only after an explicit download. Always prefer a connected
// server so normal updates are never pinned to a saved web build.
const root = new URL(self.registration.scope);
const meta = 'dayz-pocket:' + root.pathname;
const key = new URL('offline-active', root).href;

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

async function savedResponse(url) {
  const marker = await caches.match(key, { cacheName: meta });
  if (!marker) return null;
  const { name } = await marker.json();
  if (!name || !name.startsWith(meta + '#')) return null;
  return caches.match(url, { cacheName: name });
}

async function serve(request, url) {
  if (self.navigator.onLine === false) {
    const local = await savedResponse(url);
    if (local) return local;
  }
  try {
    const response = await fetch(request);
    if (response.status < 500) return response;
    return await savedResponse(url) || response;
  } catch (error) {
    const local = await savedResponse(url);
    if (local) return local;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('X-DayZ-Pack')) return;
  const url = new URL(request.url);
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return;
  const rel = url.pathname.slice(root.pathname.length);
  if (rel && !/^(?:index\.html$|manifest\.webmanifest$|offline-pack\.json$|store\/yandex_icon_512x512\.png$|(?:assets|js|css)\/)/.test(rel)) return;
  event.respondWith(serve(request, new URL(rel || 'index.html', root).href));
});
