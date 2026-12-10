import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { SHARED_CLIENT_NAMESPACES, type ClientNamespace } from "./client-namespaces";

export { SIGNED_IN_CLIENT_NAMESPACES } from "./client-namespaces";

/** Wraps an area so its client components get only the namespaces it lists (see ./client-namespaces.ts). */
export async function ClientMessages({
  also = [],
  all = false,
  children,
}: {
  /** Namespaces this area adds to the shared ones. */
  also?: readonly ClientNamespace[];
  /** The whole catalogue (admin console). */
  all?: boolean;
  children: React.ReactNode;
}) {
  const messages = await getMessages();
  const picked = all
    ? messages
    : Object.fromEntries(
        [...SHARED_CLIENT_NAMESPACES, ...also]
          .filter((ns) => ns in messages)
          .map((ns) => [ns, messages[ns]]),
      );
  return <NextIntlClientProvider messages={picked}>{children}</NextIntlClientProvider>;
}
