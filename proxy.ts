import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, type Locale } from "@/i18n/config";
import {
  PUBLIC_PATH_HEADER,
  URL_LOCALE_HEADER,
  isPublicPath,
  localizedPath,
  withoutEnglishPrefix,
} from "@/i18n/public-urls";
import { adminSiteUrl, appMode, isAdminPath } from "@/lib/app-mode";
import { safeNextPath } from "@/lib/auth/paths";
import { updateSession } from "@/lib/supabase/proxy-session";

const PROTECTED_PREFIXES = ["/dashboard", "/create", "/admin"];
const AUTH_PAGES = ["/auth/login", "/auth/signup"];
/** Only these paths need the Supabase session refreshed; gift pages never do. */
const SESSION_PREFIXES = [...PROTECTED_PREFIXES, ...AUTH_PAGES, "/auth/reset"];

const startsWithAny = (pathname: string, prefixes: string[]) =>
  prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

const LOCALE_COOKIE_OPTIONS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

/** Request headers for a public page: its language and its path without /en. Any copies sent by the browser are replaced. */
function publicHeaders(request: NextRequest, locale: Locale, path: string) {
  const headers = new Headers(request.headers);
  headers.set(URL_LOCALE_HEADER, locale);
  headers.set(PUBLIC_PATH_HEADER, path);
  return headers;
}

/**
 * Runs before every page request (static files are excluded by the matcher).
 * 1. Splits the sites when EAIN_APP_MODE is set:
 *    - admin site serves only /admin, /auth and /api; everything else goes to /admin.
 *    - user site sends /admin to the admin site.
 * 2. Gives public pages an address per language: plain is Burmese, /en/... English.
 * 3. Keeps the Supabase session fresh on account pages.
 * 4. Sends signed-out visitors to login, and signed-in visitors away from login.
 * Authorization itself is enforced by RLS and server code, not here.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (appMode === "admin") {
    const allowed =
      isAdminPath(pathname) || pathname.startsWith("/auth/") || pathname.startsWith("/api/");
    if (!allowed) return NextResponse.redirect(new URL("/admin", request.url));
    if (pathname === "/auth/signup")
      return NextResponse.redirect(new URL("/auth/login", request.url));
  } else if (appMode === "user" && adminSiteUrl && isAdminPath(pathname)) {
    return NextResponse.redirect(new URL(pathname + search, adminSiteUrl));
  }

  // Public pages: one address per language (i18n/public-urls.ts).
  const english = withoutEnglishPrefix(pathname);
  if (english !== null) {
    // Only public pages have an English address; anything else drops the prefix.
    if (!isPublicPath(english))
      return NextResponse.redirect(new URL(english + search, request.url));
    const url = request.nextUrl.clone();
    url.pathname = english;
    const response = NextResponse.rewrite(url, {
      request: { headers: publicHeaders(request, "en", english) },
    });
    // The rest of the site (dashboard, editor) follows the language the visitor came in with.
    if (request.cookies.get(LOCALE_COOKIE)?.value !== "en")
      response.cookies.set(LOCALE_COOKIE, "en", LOCALE_COOKIE_OPTIONS);
    return response;
  }
  if (isPublicPath(pathname)) {
    // Someone who chose English gets the English address of the same page.
    if (request.cookies.get(LOCALE_COOKIE)?.value === "en")
      return NextResponse.redirect(new URL(localizedPath(pathname, "en") + search, request.url));
    return NextResponse.next({ request: { headers: publicHeaders(request, "my", pathname) } });
  }

  if (!startsWithAny(pathname, SESSION_PREFIXES)) return NextResponse.next();

  const { response, user } = await updateSession(request);
  const home = appMode === "admin" ? "/admin" : "/dashboard";

  if (startsWithAny(pathname, PROTECTED_PREFIXES) && !user) {
    const login = request.nextUrl.clone();
    login.pathname = "/auth/login";
    login.search = "";
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  if (AUTH_PAGES.includes(pathname) && user) {
    const requested = request.nextUrl.searchParams.get("next");
    const next = requested ? safeNextPath(requested) : home;
    return NextResponse.redirect(new URL(next, request.url));
  }

  // The reset page only works with the session a reset link creates.
  if (pathname === "/auth/reset" && !user) {
    return NextResponse.redirect(new URL("/auth/forgot?notice=expired", request.url));
  }

  return response;
}

export const config = {
  // Everything except Next internals, forwarded photos (/media, /avatar) and files with an extension (images, icons, robots.txt, sitemap.xml).
  matcher: ["/((?!_next/|__nextjs|media/|avatar/|.*\\.[a-zA-Z0-9]+$).*)"],
};
