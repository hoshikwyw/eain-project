import type { Metadata } from "next";

/** The editor is private, like the picker beside it: never a search result. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
