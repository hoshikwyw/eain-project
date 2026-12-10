/*
 * Eain service worker: keeps what a phone already loaded, so a weak or lost
 * connection (common on Myanmar mobile data) does not lose a gift someone
 * opened. Registered from components/pwa/service-worker.tsx, production only.
 *
 * - Site code, fonts, brand pictures and scenes: kept after first use.
 * - Opened gifts (/g/...) and their photos (/media/...): fetched fresh when
 *   there is signal, otherwise the last copy opened on this phone. At most
 *   20 gifts, for 30 days.
 * - Public pages: fresh when possible, otherwise the last copy.
 * - Dashboard, editor, sign-in, admin and /api: never stored, always live.
 * - Nothing to show and no signal: /offline.html.
 *
 * Change VERSION when this file's behaviour changes; old caches are dropped.
 */
const VERSION = "v1";
const STATIC = `eain-static-${VERSION}`;
const PAGES = `eain-pages-${VERSION}`;
const GIFTS = `eain-gifts-${VERSION}`;
const MEDIA = `eain-media-${VERSION}`;
const KEEP = [STATIC, PAGES, GIFTS, MEDIA];
const OFFLINE = "/offline.html";
const GIFT_LIMIT = 20;
const GIFT_DAYS = 30;
const STATIC_LIMIT = 400;
const MEDIA_LIMIT = 120;
const NETWORK_WAIT_MS = 6000;

const PRIVATE = /^\/(dashboard|create|admin|auth|api|try)(\/|$)/;
const PUBLIC_PAGE = /^\/(en(\/|$))?((templates|occasions)(\/[a-z0-9-]+)?|privacy|terms|security|cookies|contact)?\/?$/;
const STATIC_FILE = /^\/(_next\/static\/|brand\/|scenes\/|icon\.png|apple-icon\.png|offline\.html)/;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC)
      .then((c) => c.addAll([OFFLINE, "/brand/logo-mark.webp"]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith("eain-") && !KEEP.includes(n)).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

/** Only complete, same-site answers are worth keeping. */
const keepable = (res) => res && res.ok && res.type === "basic";

/** Drops the oldest entries once a cache holds more than `max`. */
async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

/** The network, but no longer than `ms`: a weak signal should not keep a stored copy waiting. */
function networkWithin(request, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("slow")), ms);
    fetch(request).then(
      (res) => { clearTimeout(timer); resolve(res); },
      (err) => { clearTimeout(timer); reject(err); },
    );
  });
}

/** Stored first; fetched and stored when missing. For files whose address changes when they do. */
async function cacheFirst(request) {
  const hit = await caches.match(request, { cacheName: STATIC });
  if (hit) return hit;
  const res = await fetch(request);
  if (keepable(res)) {
    const cache = await caches.open(STATIC);
    await cache.put(request, res.clone());
    trim(STATIC, STATIC_LIMIT);
  }
  return res;
}

/** A page: fresh when there is signal, else the stored copy, else the offline page. */
async function page(request, cacheName, limit) {
  const url = new URL(request.url);
  // Stored under the address without its query, so ?category=… or a share
  // tracking parameter still finds the page.
  const key = new Request(url.origin + url.pathname);
  try {
    const res = await networkWithin(request, NETWORK_WAIT_MS);
    if (keepable(res)) {
      const cache = await caches.open(cacheName);
      // The date it was stored, so old gifts can be dropped after GIFT_DAYS.
      const headers = new Headers(res.headers);
      headers.set("x-eain-stored", String(Date.now()));
      const body = await res.clone().blob();
      await cache.put(key, new Response(body, { status: res.status, statusText: res.statusText, headers }));
      if (limit) trim(cacheName, limit);
    }
    return res;
  } catch {
    const stored = await caches.match(key, { cacheName });
    if (stored) {
      const age = Date.now() - Number(stored.headers.get("x-eain-stored") || 0);
      if (cacheName !== GIFTS || age < GIFT_DAYS * 86400000) return stored;
    }
    // A slow network that answers after all is better than the offline page.
    try {
      return await fetch(request);
    } catch {
      return (await caches.match(OFFLINE)) || new Response("Offline", { status: 503 });
    }
  }
}

/** A gift photo: signed addresses change every visit, so the stored copy is found by path. */
async function media(request) {
  const url = new URL(request.url);
  const key = new Request(url.origin + url.pathname);
  try {
    const res = await networkWithin(request, NETWORK_WAIT_MS * 2);
    if (keepable(res)) {
      const cache = await caches.open(MEDIA);
      await cache.put(key, res.clone());
      trim(MEDIA, MEDIA_LIMIT);
    }
    return res;
  } catch (err) {
    const stored = await caches.match(key, { cacheName: MEDIA });
    if (stored) return stored;
    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname;

  // In-app page changes (React Server Component requests) are left to Next,
  // which waits and retries while offline (experimental.useOffline).
  if (request.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) return;

  if (STATIC_FILE.test(path)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (path.startsWith("/media/")) {
    event.respondWith(media(request));
    return;
  }
  if (request.mode !== "navigate") return;
  if (path.startsWith("/g/")) {
    event.respondWith(page(request, GIFTS, GIFT_LIMIT));
    return;
  }
  if (PUBLIC_PAGE.test(path)) {
    event.respondWith(page(request, PAGES, 40));
    return;
  }
  if (PRIVATE.test(path)) {
    // Never stored. With no signal, the offline page instead of the browser's error.
    event.respondWith(fetch(request).catch(async () => (await caches.match(OFFLINE)) || Response.error()));
  }
});
