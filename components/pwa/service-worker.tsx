"use client";

import { useEffect } from "react";

/**
 * Registers public/sw.js, which keeps what this phone already loaded so an
 * opened gift still opens with no signal. Production only: in development
 * the worker would serve stale code, so any worker left over from testing a
 * production build on this address is removed instead.
 */
export function ServiceWorker({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production" || !enabled) {
      void navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => undefined);
      return;
    }
    const register = () =>
      void navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => undefined); // Without it the site works as before.
    // After the page has loaded, so it never competes with what the visitor came for.
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, [enabled]);
  return null;
}
