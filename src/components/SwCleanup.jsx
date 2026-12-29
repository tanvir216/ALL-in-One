"use client";

import { useEffect } from "react";

/** PWA was removed in vr6. If a visitor still has the old service
 *  worker registered, unregister it and clear its caches so they
 *  always get the fresh site. Renders nothing. */
export default function SwCleanup() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) =>
          Promise.all(registrations.map((r) => r.unregister()))
        )
        .catch(() => {});
    }
    if ("caches" in window) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
        .catch(() => {});
    }
  }, []);

  return null;
}
