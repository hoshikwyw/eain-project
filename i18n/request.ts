import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { LOCALE_COOKIE, isLocale, localeFromAcceptLanguage } from "./config";
import { URL_LOCALE_HEADER } from "./public-urls";

/**
 * Public pages take their language from the address (Burmese plain, English
 * under /en; proxy.ts passes it on, see i18n/public-urls.ts). Every other
 * page takes it from a cookie, then the browser language, so gift links stay
 * short and identical in every language.
 */
export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const fromUrl = headerStore.get(URL_LOCALE_HEADER);
  const fromCookie = cookieStore.get(LOCALE_COOKIE)?.value;

  const locale = isLocale(fromUrl)
    ? fromUrl
    : isLocale(fromCookie)
      ? fromCookie
      : localeFromAcceptLanguage(headerStore.get("accept-language"));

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
