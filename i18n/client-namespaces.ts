/**
 * Texts the browser needs. Without a `messages` prop next-intl puts the whole
 * catalogue (about 100 KB in Burmese, a third of it the admin console) into
 * every page's HTML, which a first visit on weak mobile data pays for. So each
 * area hands its client components only the namespaces they read.
 *
 * Every page gets SHARED; the signed-in areas add SIGNED_IN and the admin
 * console gets everything. supabase/tests/client-messages.test.mts checks
 * that each namespace a client component reads is listed here.
 */
export const SHARED_CLIENT_NAMESPACES = [
  "auth",
  "common",
  "create",
  "errorPage",
  "gift",
  "offline",
  "report",
  "settings",
  "share",
  "toast",
] as const;

/** Read by the dashboard, the template picker, the editor and the guest editor. */
export const SIGNED_IN_CLIENT_NAMESPACES = ["dashboard", "editor"] as const;

export type ClientNamespace =
  (typeof SHARED_CLIENT_NAMESPACES)[number] | (typeof SIGNED_IN_CLIENT_NAMESPACES)[number];
