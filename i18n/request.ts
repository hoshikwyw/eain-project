import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { LOCALE_COOKIE, isLocale, localeFromAcceptLanguage } from "./config";
import { URL_LOCALE_HEADER } from "./public-urls";

/**
 * Pages take their language from the route: proxy.ts rewrites every page
 * address to /my/... or /en/... (public pages by their address, Burmese plain
 * and English under /en; every other page by the EAIN_LOCALE cookie, then the
 * browser language, so gift links stay short and identical in every
 * language), and app/[locale]/layout.tsx passes it on with setRequestLocale.
 * Reading it there, rather than from the request, lets a public page be
 * rendered once and kept.
 *
 * API routes have no language in their path; they fall back to the same rule
 * from the request itself.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  const fromRoute = await requestLocale;
  const locale = isLocale(fromRoute) ? fromRoute : await localeFromRequest();

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    formats: {
      number: {
        // Numbers the app prints: Myanmar numerals in Burmese. The numbering
        // system is named outright because many browsers ship no Burmese
        // locale data and would otherwise fall back to Latin digits on the
        // client while the server had sent Myanmar ones.
        digits: locale === "my" ? { numberingSystem: "mymr" } : {},
      },
    },
  };
});

/** The language for a request outside the page routes (API routes). */
async function localeFromRequest() {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const fromUrl = headerStore.get(URL_LOCALE_HEADER);
  const fromCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  if (isLocale(fromUrl)) return fromUrl;
  if (isLocale(fromCookie)) return fromCookie;
  return localeFromAcceptLanguage(headerStore.get("accept-language"));
}
