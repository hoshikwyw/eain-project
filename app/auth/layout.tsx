import type { Metadata } from "next";

/**
 * Sign-in, sign-up and password pages are not search results. robots.txt
 * lets crawlers fetch them so this noindex is actually seen; a page that is
 * only blocked in robots.txt can still be listed from links to it.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
