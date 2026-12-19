// QUANT EXTREME AI V132 service worker: offline shell, stale-while-revalidate
// static assets, network-first navigations, explicit update flow.
// APIs / market data / auth are cross-origin or non-GET and never cached.
// V127: chunks/data124.js is NOT precached — it lazy-loads on first need
// and is then runtime-cached by the stale-while-revalidate handler below.
const CACHE = 'quant-extreme-ai-v132';
const ASSETS = ['./', './index.html', './style.css', './app.js', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', (event) => {
  // Precache tolerantly: one missing asset must not break the whole install.
  // No skipWaiting here: an update waits until the user taps Reload (or all
  // tabs close), so a live session is never swapped mid-trade.
  event.waitUntil(
    caches.open(CACHE).then((c) => Promise.allSettled(ASSETS.map((u) => c.add(u))))
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data && event.data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ version: 'V132', cache: CACHE });
  }
});
function cacheable(res) {
  return res && res.ok && res.status === 200 && (res.type === 'basic' || res.type === 'default');
}
// V127: tapping a local browser notification focuses the app (or opens it
// at Price Alerts). Notifications are shown by the page via
// registration.showNotification — there is no server Web Push subscription.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || './index.html#view=alerts';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) { client.navigate(target).catch(() => {}); return client.focus(); }
      }
      return self.clients.openWindow(target);
    })
  );
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // APIs/market data: network only
  if (req.mode === 'navigate') {
    // Network-first with a short timeout, offline fallback to the cached shell.
    event.respondWith(
      Promise.race([
        fetch(req),
        new Promise((_, reject) => setTimeout(() => reject(new Error('nav-timeout')), 4000)),
      ]).then((res) => {
        if (cacheable(res)) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }
  // Static assets: stale-while-revalidate (instant + fresh next load).
  event.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req).then((res) => {
        if (cacheable(res)) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => hit);
      return hit || network;
    })
  );
});
