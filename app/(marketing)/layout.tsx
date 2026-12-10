import type { Metadata } from "next";
import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import type { Locale } from "@/i18n/config";
import { PUBLIC_PATH_HEADER, localizedPath } from "@/i18n/public-urls";

/**
 * Every public page names its own address as canonical and points search
 * engines to the other language's address (hreflang). Burmese is the plain
 * address and also the default for other languages (x-default). The path
 * comes from proxy.ts, without the query, so /templates?category=… shares
 * the canonical of /templates.
 */
export async function generateMetadata(): Promise<Metadata> {
  const path = (await headers()).get(PUBLIC_PATH_HEADER);
  if (!path) return {};
  const locale = (await getLocale()) as Locale;
  const self = localizedPath(path, locale);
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
    },
  };
}

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
