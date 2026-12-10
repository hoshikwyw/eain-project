import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import type { Locale } from "./config";
import { PUBLIC_PATH_HEADER, localizedPath } from "./public-urls";

/** For server components: turns "/templates" into this page's language address ("/en/templates" in English). */
export async function getLocalizedPath(): Promise<(path: string) => string> {
  const locale = (await getLocale()) as Locale;
  return (path) => localizedPath(path, locale);
}

/**
 * The same public page in the other language, for the language switch.
 * Null on pages that have one address for both languages (dashboard, editor…).
 */
export async function otherLanguageAddress(): Promise<string | null> {
  const path = (await headers()).get(PUBLIC_PATH_HEADER);
  if (!path) return null;
  const locale = (await getLocale()) as Locale;
  return localizedPath(path, locale === "en" ? "my" : "en");
}
