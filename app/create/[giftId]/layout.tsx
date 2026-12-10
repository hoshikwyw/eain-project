import type { Metadata } from "next";
import { ClientMessages, SIGNED_IN_CLIENT_NAMESPACES } from "@/i18n/client-messages";

/** The editor is private, like the picker beside it: never a search result. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return <ClientMessages also={SIGNED_IN_CLIENT_NAMESPACES}>{children}</ClientMessages>;
}
