'use strict';
/* MecanoData service worker — v17 offline PWA shell.
   - Precaches ONLY the app shell (HTML/CSS/JS/manifest/icons) so the
     offline tabs (DTC library, diagnostics, garage, calculators) open
     with no signal after one online visit / install.
   - Live API calls (RDW, NHTSA, AutoTools, ...) are NEVER cached: they
     are cross-origin and pass straight to the network, so no stale
     plate/recall/price data can ever be served as if live. Offline,
     those lookups fail honestly in the UI.
   - Navigations: network-first (fresh shell when online), cached
     index.html fallback when offline.
   - Same-origin assets: stale-while-revalidate.
   - Update flow: a new worker waits; the page shows an update banner
     and only then posts SKIP_WAITING (pwa16.js). Bump CACHE on every
     published version or returning phones keep the old shell. */
var CACHE = 'mecano-shell-v28';
var CORE = [
  './',
  'index.html',
  'style.css',
  'app.js', 'garage.js', 'workshop.js', 'catalog.js', 'diagrams.js',
  'electric.js', 'pids.js', 'sources2.js', 'ux2.js', 'dtc-offline.js',
  'fitment.js', 'nearby.js', 'diag14.js', 'sources3.js', 'polish14.js',
  'dossier15.js', 'pwa16.js', 'inspect17.js', 'wave17.js', 'ac18.js', 'adas18.js',
  'keys19.js', 'tyres19.js', 'brakes20.js', 'engine20.js', 'trans21.js', 'susp21.js', 'exhaust22.js', 'inject22.js', 'cool23.js', 'start23.js', 'lights24.js', 'oils24.js', 'body25.js', 'comfort25.js', 'can26.js', 'safety26.js', 'tow27.js', 'tools27.js', 'buy28.js', 'parts28.js'
];
var OPTIONAL = [
  'manifest.json',
  'icons/icon-192.png', 'icons/icon-512.png',
  'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    var cache = await caches.open(CACHE);
    await cache.addAll(CORE); /* atomic: shell is complete or install fails */
    await Promise.allSettled(OPTIONAL.map(function (u) { return cache.add(u); }));
    /* No skipWaiting here: first install activates at once (nothing to
       replace); updates wait for the user's tap on the update banner. */
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); })); /* incl. old QUANT caches */
    await self.clients.claim();
  })());
});

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data && event.data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ cache: CACHE });
  }
});

function cacheable(response) {
  return response && response.status === 200 && response.type === 'basic';
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; /* APIs: network only, never cached */
  if (req.headers && req.headers.has && req.headers.has('range')) return;

  if (req.mode === 'navigate') {
    event.respondWith((async function () {
      try {
        var fresh = await fetch(req);
        if (cacheable(fresh)) {
          var cache = await caches.open(CACHE);
          cache.put('index.html', fresh.clone());
        }
        return fresh;
      } catch (e) {
        var hit = await caches.match('index.html', { ignoreSearch: true });
        if (hit) return hit;
        return new Response('MecanoData is offline and not cached yet. Open it once with internet to save the offline shell.',
          { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  event.respondWith((async function () {
    var cache = await caches.open(CACHE);
    var hit = await cache.match(req, { ignoreSearch: true });
    var network = fetch(req).then(function (res) {
      if (cacheable(res)) cache.put(req, res.clone());
      return res;
    }).catch(function () { return null; });
    if (hit) { event.waitUntil(network); return hit; } /* stale-while-revalidate */
    var res = await network;
    if (res) return res;
    return new Response('', { status: 504, statusText: 'Offline, not cached' });
  })());
});
