import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { TemplateGrid } from "@/components/templates/template-grid";
import { OCCASIONS, OCCASION_SLUGS } from "@/content/occasions";
import { loadTemplateCards } from "@/features/gifts/template-cards";
import { getLocalizedPath } from "@/i18n/localized";
import { isSupabaseConfigured } from "@/lib/env";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("templatesPage");
  return {
    title: t("title"),
    description: t("seoDescription"),
  };
}

/** Public template library. Browsing needs no account; creating does. */
export default async function TemplatesPage({ searchParams }: PageProps<"/[locale]/templates">) {
  const t = await getTranslations("templatesPage");
  const locale = await getLocale();
  const { category: wanted } = await searchParams;
  const lang = locale === "my" ? "my" : "en";
  const tOccasion = await getTranslations("occasionPage");
  const local = await getLocalizedPath();

  const { templates, categories } = isSupabaseConfigured()
    ? await loadTemplateCards(locale === "my" ? "my" : "en")
    : { templates: [], categories: [] };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl font-semibold">{t("title")}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{t("subtitle")}</p>
        {/* Shortcuts to the occasion pages, each with its own templates and answers. */}
        <nav aria-label={tOccasion("label")} className="mt-5 flex flex-wrap gap-2">
          {OCCASION_SLUGS.map((o) => (
            <Link
              key={o}
              href={local(`/occasions/${o}`)}
              className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground sm:min-h-9"
            >
              {OCCASIONS[o][lang].name}
            </Link>
          ))}
        </nav>
      </div>
      <TemplateGrid
        templates={templates}
        categories={categories}
        mode="browse"
        locale={locale === "my" ? "my" : "en"}
        initialCategory={categories.find((c) => c.slug === wanted)?.id ?? null}
      />
    </div>
  );
}
