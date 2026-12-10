import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SkipLink } from "@/components/layout/skip-link";
import { StalePageRecovery } from "@/components/layout/stale-page-recovery";
import { ThemeProvider } from "@/components/settings/theme-provider";
import { AppToaster } from "@/components/ui/app-toaster";
import { OfflineNote } from "@/components/ui/offline-note";
import { ServiceWorker } from "@/components/pwa/service-worker";
import { ClientMessages } from "@/i18n/client-messages";
import { isLocale, locales } from "@/i18n/config";
import { appMode } from "@/lib/app-mode";
import { defaultShareImage } from "@/lib/seo";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";

/** What people search for when they want this. Search engines give it little weight; it costs nothing. */
const KEYWORDS = [
  "digital gift",
  "online greeting card",
  "e-card maker",
  "birthday card online",
  "thank you card",
  "anniversary card",
  "animated greeting card",
  "Myanmar greeting card",
  "Burmese e-card",
  "wedding invitation",
  "party invitation",
  "မင်္ဂလာဖိတ်စာ",
  "မွေးနေ့ကတ်",
  "ဒစ်ဂျစ်တယ် လက်ဆောင်",
];

/**
 * Defaults for every page. A page that sets its own title or description
 * gets the same in its link preview; the preview picture is
 * app/opengraph-image.png unless a page names another.
 */
export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "my";
  const t = await getTranslations({ locale, namespace: "brand" });
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  const verification = process.env.GOOGLE_SITE_VERIFICATION;
  return {
    metadataBase: site ? new URL(site) : undefined,
    title: { default: t("seoTitle"), template: "%s · Eain" },
    description: t("seoDescription"),
    applicationName: "Eain",
    keywords: KEYWORDS,
    openGraph: {
      siteName: "Eain",
      type: "website",
      locale: locale === "my" ? "my_MM" : "en_US",
      images: [defaultShareImage(t("seoTitle"))],
    },
    twitter: { card: "summary_large_image" },
    // The admin console is never for search engines. Private pages on the
    // user site are kept out by robots.txt and by their own layouts.
    robots:
      appMode === "admin"
        ? { index: false, follow: false }
        : {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              "max-image-preview": "large",
              "max-snippet": -1,
            },
          },
    verification: verification ? { google: verification } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#170d1b" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Every page sits under its language: proxy.ts rewrites each address to
 * /my/... or /en/... (public pages by their address, the rest by the
 * EAIN_LOCALE cookie, then the browser language), so the language is part of
 * the route and a page that reads nothing else can be rendered once and kept.
 * Nobody types these addresses; proxy.ts sends /my/... back to the plain one.
 */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale} className={`${fontVariables} h-full antialiased`} suppressHydrationWarning>
      {/* Browser extensions (ColorZilla, Grammarly) add attributes to body before React loads. */}
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <ClientMessages>
          <ThemeProvider>
            <SkipLink />
            <StalePageRecovery />
            {children}
            <AppToaster />
            <OfflineNote />
            {/* Keeps opened gifts on the phone; not on the admin console. */}
            <ServiceWorker enabled={appMode !== "admin"} />
          </ThemeProvider>
        </ClientMessages>
      </body>
    </html>
  );
}
