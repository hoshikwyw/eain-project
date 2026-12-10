import { ClientMessages, SIGNED_IN_CLIENT_NAMESPACES } from "@/i18n/client-messages";

/** The guest editor reads the same texts as the signed-in editor. */
export default function TryLayout({ children }: { children: React.ReactNode }) {
  return <ClientMessages also={SIGNED_IN_CLIENT_NAMESPACES}>{children}</ClientMessages>;
}
