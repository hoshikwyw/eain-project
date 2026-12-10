import type { Locale } from "./config";

/*
 * Public pages have one address per language so search engines can index
 * both: the plain address is Burmese (most visitors read Burmese) and the
 * English page lives under /en. proxy.ts rewrites /en/... to the same page
 * and tells i18n/request.ts the language through these request headers.
 * Everything else (dashboard, editor, gifts, auth) keeps one address and
 * follows the language cookie, as before.
 *
 * No server-only imports here: the proxy, pages and client components share it.
 */

/** Language the address asked for ("en" or "my"). Set by proxy.ts on public pages only. */
export const URL_LOCALE_HEADER = "x-eain-url-locale";
/** The public page's path without the /en prefix, e.g. "/templates". Set by proxy.ts. */
export const PUBLIC_PATH_HEADER = "x-eain-public-path";

const PUBLIC_EXACT = ["/", "/templates", "/privacy", "/terms", "/security", "/cookies", "/contact"];

/** Pages that exist in both languages under their own address. */
export function isPublicPath(pathname: string): boolean {
  return (
    PUBLIC_EXACT.includes(pathname) ||
    /^\/templates\/[a-z0-9-]+$/.test(pathname) ||
    /^\/occasions\/[a-z0-9-]+$/.test(pathname)
  );
}

/** "/en/templates" → "/templates", "/en" → "/", anything else → null. */
export function withoutEnglishPrefix(pathname: string): string | null {
  if (pathname === "/en") return "/";
  if (pathname.startsWith("/en/")) return pathname.slice(3);
  return null;
}

/**
 * The address of a public page in a language. Query and hash are kept;
 * paths that are not public pages come back unchanged.
 * localizedPath("/templates?category=love", "en") → "/en/templates?category=love"
 */
export function localizedPath(path: string, locale: Locale): string {
  const cut = path.search(/[?#]/);
  const base = cut === -1 ? path : path.slice(0, cut);
  const rest = cut === -1 ? "" : path.slice(cut);
  if (locale !== "en" || !isPublicPath(base)) return path;
  return (base === "/" ? "/en" : `/en${base}`) + rest;
}
