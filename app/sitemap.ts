import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { isAvailableTemplate } from "@/features/gifts/templates";
import { localizedPath } from "@/i18n/public-urls";
import { isSupabaseConfigured, publicEnv, requireSupabasePublicEnv } from "@/lib/env";

/** The public template pages: active templates that have a layout in code. */
async function templateSlugs(): Promise<string[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const { url, anonKey } = requireSupabasePublicEnv();
    const supabase = createClient(url, anonKey, { auth: { persistSession: false } });
    const { data } = await supabase.from("templates").select("slug").eq("is_active", true);
    return (data ?? []).map((r) => r.slug).filter(isAvailableTemplate);
  } catch {
    return [];
  }
}

type Page = { path: string; changeFrequency: "weekly" | "monthly" | "yearly"; priority: number };

/**
 * Public marketing pages only, each in both languages: the plain address is
 * Burmese, /en/... is English (i18n/public-urls.ts). Every entry lists its
 * language versions (hreflang). Gift, dashboard and admin routes are never listed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = (publicEnv.NEXT_PUBLIC_SITE_URL ?? "http://localhost:5173").replace(/\/$/, "");
  const now = new Date();
  const pages: Page[] = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/templates", changeFrequency: "weekly", priority: 0.9 },
    ...(await templateSlugs()).map(
      (slug): Page => ({ path: `/templates/${slug}`, changeFrequency: "monthly", priority: 0.7 }),
    ),
    { path: "/privacy", changeFrequency: "monthly", priority: 0.4 },
    { path: "/terms", changeFrequency: "monthly", priority: 0.4 },
    { path: "/security", changeFrequency: "monthly", priority: 0.4 },
    { path: "/cookies", changeFrequency: "yearly", priority: 0.3 },
    { path: "/contact", changeFrequency: "yearly", priority: 0.3 },
  ];
  const at = (path: string) => `${origin}${path === "/" ? "/" : path}`;
  return pages.flatMap(({ path, changeFrequency, priority }) => {
    const languages = { my: at(path), en: at(localizedPath(path, "en")), "x-default": at(path) };
    return (["my", "en"] as const).map((locale) => ({
      url: languages[locale],
      lastModified: now,
      changeFrequency,
      priority,
      alternates: { languages },
    }));
  });
}
