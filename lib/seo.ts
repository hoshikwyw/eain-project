import type { Metadata } from "next";
import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { PUBLIC_PATH_HEADER, localizedPath } from "@/i18n/public-urls";
import { publicEnv } from "@/lib/env";

/**
 * The site's link-preview picture (app/opengraph-image.png, 1200×630). Named
 * outright: once a layout sets its own openGraph, Next no longer adds the
 * file-based picture, and links shared in chats showed none.
 */
export function defaultShareImage(alt: string) {
  return { url: "/opengraph-image.png", width: 1200, height: 630, type: "image/png", alt };
}

/** The site's own address without a trailing slash, or null when not configured. */
export function siteOrigin(): string | null {
  return publicEnv.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? null;
}

/**
 * Canonical address, language versions (hreflang) and link-preview basics
 * for the public page being rendered. Empty on pages without a per-language
 * address. A page that adds its own openGraph (a picture) spreads
 * `openGraph` from here first, because Next replaces a parent's openGraph
 * object rather than merging it.
 */
export async function publicPageMeta(): Promise<Pick<Metadata, "alternates" | "openGraph">> {
  const path = (await headers()).get(PUBLIC_PATH_HEADER);
  if (!path) return {};
  const locale = (await getLocale()) as Locale;
  const self = localizedPath(path, locale);
  const t = await getTranslations("brand");
  return {
    alternates: {
      canonical: self,
      languages: { my: path, en: localizedPath(path, "en"), "x-default": path },
    },
    openGraph: {
      siteName: "Eain",
      type: "website",
      url: self,
      locale: locale === "my" ? "my_MM" : "en_US",
      alternateLocale: locale === "my" ? ["en_US"] : ["my_MM"],
      images: [defaultShareImage(t("seoTitle"))],
    },
  };
}

/**
 * Structured data for search engines (schema.org JSON-LD) as a script tag's
 * text. "<" is escaped so text from the database can never close the tag.
 */
export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

/** Absolute address of a path on this site. */
export function absolute(origin: string, path: string): string {
  return path === "/" ? `${origin}/` : `${origin}${path}`;
}
