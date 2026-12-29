// VersityReport — PWA removed (vr6).
// This kill-switch service worker replaces the old offline worker:
// it deletes every cache, unregisters itself and reloads open pages
// once, so no visitor stays stuck on a stale cached version.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: "window" });
      await Promise.all(
        clients.map((client) => client.navigate(client.url).catch(() => {}))
      );
    })()
  );
});

// No fetch handler: every request goes straight to the network.
