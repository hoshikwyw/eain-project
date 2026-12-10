import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/ui/status-page";
import { isLocale } from "@/i18n/config";
import { fontVariables } from "@/lib/fonts";
import en from "@/messages/en.json";
import my from "@/messages/my.json";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eain",
  robots: { index: false, follow: false },
};

/**
 * An address no page answers. The root layout sits under the language route
 * (app/[locale]), so there is no single layout to put a 404 in; Next serves
 * this page whole instead (experimental.globalNotFound in next.config.ts),
 * already rendered, so it shows before any script arrives. The language is
 * the one proxy.ts chose for the address.
 */
export default async function GlobalNotFound() {
  const chosen = (await headers()).get("x-next-intl-locale");
  const locale = isLocale(chosen) ? chosen : "my";
  const t = (locale === "my" ? my : en).notFound;

  return (
    <html lang={locale} className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <main id="main" className="flex flex-1 flex-col">
          <StatusPage title={t.title} text={t.text} logo>
            <Button asChild>
              <Link href={locale === "en" ? "/en" : "/"}>{t.home}</Link>
            </Button>
          </StatusPage>
        </main>
      </body>
    </html>
  );
}
