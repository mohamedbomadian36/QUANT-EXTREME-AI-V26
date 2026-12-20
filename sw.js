// MecanoData replaces the former QUANT site at this origin.
// Kill-switch service worker: the old QUANT worker cached its shell under
// quant-extreme-ai-v* caches, so returning visitors could keep seeing the
// old site. This worker takes over immediately, deletes every cache,
// unregisters itself, and reloads open tabs so they fetch MecanoData fresh
// from the network. MecanoData itself registers no service worker and
// caches nothing.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    await Promise.all(clients.map((client) => client.navigate(client.url).catch(() => {})));
  })());
});

// No fetch handler: every request goes straight to the network, so no
// stale QUANT shell or asset can be served while this worker is active.
