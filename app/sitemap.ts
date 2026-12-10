import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { getLegalDoc, type LegalKey } from "@/content/legal";
import { OCCASION_SLUGS } from "@/content/occasions";
import { isAvailableTemplate } from "@/features/gifts/templates";
import { localizedPath } from "@/i18n/public-urls";
import { isSupabaseConfigured, publicEnv, requireSupabasePublicEnv } from "@/lib/env";

/** Rebuilt at most hourly, so a new or changed template shows up without a deploy. */
export const revalidate = 3600;

type TemplateRow = { slug: string; updated_at: string };

/** The public template pages: active templates that have a layout in code, with when each last changed. */
async function templateRows(): Promise<TemplateRow[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const { url, anonKey } = requireSupabasePublicEnv();
    const supabase = createClient(url, anonKey, { auth: { persistSession: false } });
    const { data } = await supabase
      .from("templates")
      .select("slug, updated_at")
      .eq("is_active", true);
    return (data ?? []).filter((r) => isAvailableTemplate(r.slug));
  } catch {
    return [];
  }
}

type Page = {
  path: string;
  /** Real date of the last change; left out when unknown rather than claiming "now". */
  lastModified?: Date;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
};

const legalDate = (key: LegalKey) => new Date(getLegalDoc("en", key).updated);

/**
 * Public marketing pages only, each in both languages: the plain address is
 * Burmese, /en/... is English (i18n/public-urls.ts). Every entry lists its
 * language versions (hreflang). Gift, dashboard and admin routes are never listed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = (publicEnv.NEXT_PUBLIC_SITE_URL ?? "http://localhost:5173").replace(/\/$/, "");
  const rows = await templateRows();
  // The home page and the library change when a template does.
  const latest = rows.length
    ? new Date(Math.max(...rows.map((r) => Date.parse(r.updated_at))))
    : undefined;
  const pages: Page[] = [
    { path: "/", lastModified: latest, changeFrequency: "weekly", priority: 1 },
    { path: "/templates", lastModified: latest, changeFrequency: "weekly", priority: 0.9 },
    ...rows.map((r): Page => ({
      path: `/templates/${r.slug}`,
      lastModified: new Date(r.updated_at),
      changeFrequency: "monthly",
      priority: 0.7,
    })),
    // Occasion pages: what people search for ("မင်္ဂလာဖိတ်စာ"), changing when a template does.
    ...OCCASION_SLUGS.map((o): Page => ({
      path: `/occasions/${o}`,
      lastModified: latest,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
    {
      path: "/privacy",
      lastModified: legalDate("privacy"),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    { path: "/terms", lastModified: legalDate("terms"), changeFrequency: "monthly", priority: 0.4 },
    {
      path: "/security",
      lastModified: legalDate("security"),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      path: "/cookies",
      lastModified: legalDate("cookies"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    { path: "/contact", changeFrequency: "yearly", priority: 0.3 },
  ];
  const at = (path: string) => `${origin}${path === "/" ? "/" : path}`;
  return pages.flatMap(({ path, lastModified, changeFrequency, priority }) => {
    const languages = { my: at(path), en: at(localizedPath(path, "en")), "x-default": at(path) };
    return (["my", "en"] as const).map((locale) => ({
      url: languages[locale],
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
    }));
  });
}
