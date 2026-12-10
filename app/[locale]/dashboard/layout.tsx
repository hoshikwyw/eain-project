import type { Metadata } from "next";
import { AppShell } from "@/components/dashboard/app-shell";
import { ClientMessages, SIGNED_IN_CLIENT_NAMESPACES } from "@/i18n/client-messages";

/** Signed-in pages are private: nothing here belongs in a search result. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DashboardLayout({ children }: LayoutProps<"/[locale]/dashboard">) {
  return (
    <ClientMessages also={SIGNED_IN_CLIENT_NAMESPACES}>
      <AppShell>{children}</AppShell>
    </ClientMessages>
  );
}
