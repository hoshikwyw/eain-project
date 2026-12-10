import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const baseSecurityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Animated scenes (public/scenes) are static pages shown inside a frame on
// the gift page and in the editor, so this site, and only this site, may
// frame them. They hold no gift content of their own and are not for search.
const scenePageHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

// Gift links carry a secret token in the URL. Never leak it through the
// Referer header and never let search engines index it.
const giftPageHeaders = [
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

// Photos live in a private Supabase bucket. Browsers never fetch them from
// the Supabase host, which some networks (Myanmar among them) cannot reach;
// they ask this site for /media/... and the request is forwarded here. The
// signature token travels in the query string, which a rewrite keeps, so
// access rules are unchanged. features/gifts/media.ts writes these URLs.
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const mediaHeaders = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // When the connection drops (common on Myanmar mobile data), page changes,
    // prefetches and Server Actions (saving and publishing a gift) wait and
    // retry once it is back, instead of failing. components/ui/offline-note.tsx
    // tells the person. Experimental in Next 16: remove this line to turn it off.
    useOffline: true,
    // Addresses no page answers get app/global-not-found.tsx: the root layout
    // sits under the language route (app/[locale]), so no layout can hold a 404.
    globalNotFound: true,
  },
  // Every deploy gets its own id. A tab still showing an older deploy then
  // notices the mismatch on its next navigation and reloads itself, instead
  // of calling server actions the new deploy does not know. Vercel sets
  // NEXT_DEPLOYMENT_ID itself when Skew Protection is on (Pro plans); the
  // Hobby plan gets the same effect from VERCEL_DEPLOYMENT_ID.
  deploymentId: process.env.NEXT_DEPLOYMENT_ID || process.env.VERCEL_DEPLOYMENT_ID || undefined,
  // The admin dev server (scripts/dev.mjs admin) builds into its own folder
  // so it can run beside the user site without sharing a cache.
  distDir: process.env.EAIN_DIST_DIR || ".next",
  async headers() {
    return [
      { source: "/:path*", headers: baseSecurityHeaders },
      { source: "/g/:path*", headers: giftPageHeaders },
      { source: "/r/:path*", headers: giftPageHeaders },
      { source: "/scenes/:path*", headers: scenePageHeaders },
      { source: "/media/:path*", headers: mediaHeaders },
      { source: "/avatar/:path*", headers: mediaHeaders },
      // The service worker (public/sw.js) must always be fetched fresh, or a
      // phone would keep an old one; it may only run code from this site.
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  async rewrites() {
    // Google profile photos come through this site too (features/profile/avatar.ts).
    const avatars = [
      { source: "/avatar/g/:path*", destination: "https://lh3.googleusercontent.com/:path*" },
    ];
    if (!supabaseUrl) return avatars;
    return [
      { source: "/media/:path*", destination: `${supabaseUrl}/storage/v1/:path*` },
      ...avatars,
    ];
  },
};

export default withNextIntl(nextConfig);
