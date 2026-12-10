"use client";

import { useLocale } from "next-intl";
import type { Locale } from "./config";
import { localizedPath } from "./public-urls";

/** For client components: turns "/templates/x" into this page's language address. */
export function useLocalizedPath(): (path: string) => string {
  const locale = useLocale() as Locale;
  return (path) => localizedPath(path, locale);
}
