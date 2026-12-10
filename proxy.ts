import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale, localeFromAcceptLanguage, type Locale } from "@/i18n/config";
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

/** next-intl reads a page's language from this header when the page did not set it itself. */
const INTL_LOCALE_HEADER = "x-next-intl-locale";

/**
 * Sends a page request on to its language route: /templates in Burmese is
 * served by app/[locale] as /my/templates. The address in the browser does
 * not change. Public pages also get their language and their path without
 * /en as headers (i18n/public-urls.ts); copies sent by the browser are
 * replaced.
 */
function toLocaleRoute(request: NextRequest, locale: Locale, path: string, isPublic: boolean) {
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${path === "/" ? "" : path}`;
  const headers = new Headers(request.headers);
  headers.set(INTL_LOCALE_HEADER, locale);
  if (isPublic) {
    headers.set(URL_LOCALE_HEADER, locale);
    headers.set(PUBLIC_PATH_HEADER, path);
  } else {
    headers.delete(URL_LOCALE_HEADER);
    headers.delete(PUBLIC_PATH_HEADER);
  }
  return NextResponse.rewrite(url, { request: { headers } });
}

/** The language of a page without one in its address: the visitor's choice, then their browser. */
function chosenLocale(request: NextRequest): Locale {
  const fromCookie = request.cookies.get(LOCALE_COOKIE)?.value;
  return isLocale(fromCookie)
    ? fromCookie
    : localeFromAcceptLanguage(request.headers.get("accept-language"));
}

/** "/my/templates" → "/templates", "/my" → "/", anything else → null. The language route is internal. */
function withoutBurmesePrefix(pathname: string): string | null {
  if (pathname === "/my") return "/";
  if (pathname.startsWith("/my/")) return pathname.slice(3);
  return null;
}

/**
 * Runs before every page request (static files are excluded by the matcher).
 * 1. Splits the sites when EAIN_APP_MODE is set:
 *    - admin site serves only /admin, /auth and /api; everything else goes to /admin.
 *    - user site sends /admin to the admin site.
 * 2. Gives public pages an address per language: plain is Burmese, /en/... English.
 * 3. Sends every page to its language route (app/[locale]); API routes pass.
 * 4. Keeps the Supabase session fresh on account pages.
 * 5. Sends signed-out visitors to login, and signed-in visitors away from login.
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

  if (pathname === "/api" || pathname.startsWith("/api/")) return NextResponse.next();

  // The language routes are internal: /my/... is the plain address.
  const burmese = withoutBurmesePrefix(pathname);
  if (burmese !== null) return NextResponse.redirect(new URL(burmese + search, request.url));

  // Public pages: one address per language (i18n/public-urls.ts).
  const english = withoutEnglishPrefix(pathname);
  if (english !== null) {
    // Only public pages have an English address; anything else drops the prefix.
    if (!isPublicPath(english))
      return NextResponse.redirect(new URL(english + search, request.url));
    const response = toLocaleRoute(request, "en", english, true);
    // The rest of the site (dashboard, editor) follows the language the visitor came in with.
    if (request.cookies.get(LOCALE_COOKIE)?.value !== "en")
      response.cookies.set(LOCALE_COOKIE, "en", LOCALE_COOKIE_OPTIONS);
    return response;
  }
  if (isPublicPath(pathname)) {
    // Someone who chose English gets the English address of the same page.
    if (request.cookies.get(LOCALE_COOKIE)?.value === "en")
      return NextResponse.redirect(new URL(localizedPath(pathname, "en") + search, request.url));
    return toLocaleRoute(request, "my", pathname, true);
  }

  const locale = chosenLocale(request);
  if (!startsWithAny(pathname, SESSION_PREFIXES))
    return toLocaleRoute(request, locale, pathname, false);

  const { response, user } = await updateSession(request, (req) =>
    toLocaleRoute(req, locale, pathname, false),
  );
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
