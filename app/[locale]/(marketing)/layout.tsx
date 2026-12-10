import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { publicPageMeta } from "@/lib/seo";

/**
 * Every public page names its own address as canonical and points search
 * engines to the other language's address (hreflang). Burmese is the plain
 * address and also the default for other languages (x-default). The path
 * comes from proxy.ts, without the query, so /templates?category=… shares
 * the canonical of /templates.
 */
export async function generateMetadata(): Promise<Metadata> {
  return publicPageMeta();
}

export default function MarketingLayout({ children }: LayoutProps<"/[locale]">) {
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
