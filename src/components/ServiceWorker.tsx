"use client";

import { useEffect } from "react";

/**
 * Registers the conservative service worker (public/sw.js) in production
 * only: offline fallback + cache of static assets and already-opened
 * lesson chunks. Never caches API/auth/progress responses.
 */
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* offline support is progressive enhancement */
    });
  }, []);
  return null;
}
