import { ArrowRight, Check, ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { cache } from "react";
import { TemplatePreview } from "@/components/templates/template-preview";
import { Button } from "@/components/ui/button";
import {
  OCCASIONS,
  OCCASION_FAQ,
  isOccasion,
  type OccasionSlug,
  type QA,
} from "@/content/occasions";
import { loadTemplateCards } from "@/features/gifts/template-cards";
import { isAvailableTemplate } from "@/features/gifts/templates";
import { getLocalizedPath } from "@/i18n/localized";
import { localizedPath } from "@/i18n/public-urls";
import { isSupabaseConfigured } from "@/lib/env";
import { absolute, jsonLd, siteOrigin } from "@/lib/seo";

type Props = PageProps<"/[locale]/occasions/[slug]">;

const pageLocale = async () => ((await getLocale()) === "my" ? "my" : "en");

/** The occasion's copy and its templates in the order the copy lists them, once per request. */
const loadOccasion = cache(async (slug: string, locale: "en" | "my") => {
  if (!isOccasion(slug)) return null;
  const occasion = OCCASIONS[slug as OccasionSlug];
  const cards = isSupabaseConfigured() ? (await loadTemplateCards(locale)).templates : [];
  const bySlug = new Map(cards.map((c) => [c.slug, c]));
  const templates = occasion.templates
    .map((s) => bySlug.get(s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c) && isAvailableTemplate(c!.slug));
  return { copy: occasion[locale], faq: OCCASION_FAQ[slug as OccasionSlug][locale], templates };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadOccasion(slug, await pageLocale());
  if (!data) return {};
  return { title: data.copy.title, description: data.copy.description };
}

/**
 * What the page is, for search engines (schema.org): where it sits on the
 * site, the templates it lists, and its questions and answers.
 */
function structuredData(p: {
  slug: string;
  locale: "en" | "my";
  name: string;
  home: string;
  templates: { slug: string; name: string }[];
  faq: QA[];
}) {
  const origin = siteOrigin();
  if (!origin) return null;
  const at = (path: string) => absolute(origin, localizedPath(path, p.locale));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: p.home, item: at("/") },
          { "@type": "ListItem", position: 2, name: p.name, item: at(`/occasions/${p.slug}`) },
        ],
      },
      {
        "@type": "ItemList",
        name: p.name,
        itemListElement: p.templates.map((tp, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: tp.name,
          url: at(`/templates/${tp.slug}`),
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: p.faq.map((x) => ({
          "@type": "Question",
          name: x.q,
          acceptedAnswer: { "@type": "Answer", text: x.a },
        })),
      },
    ],
  };
}

/**
 * One occasion, in the words people search for it ("မင်္ဂလာဖိတ်စာ",
 * "birthday card"): what Eain does for it and the templates made for it.
 * Copy in content/occasions.ts; names and prices from the catalog.
 */
export default async function OccasionPage({ params }: Props) {
  const { slug } = await params;
  const locale = await pageLocale();
  const data = await loadOccasion(slug, locale);
  if (!data) notFound();
  const { copy, faq, templates } = data;
  const local = await getLocalizedPath();
  const [t, tCreate, tPage] = await Promise.all([
    getTranslations("occasionPage"),
    getTranslations("create"),
    getTranslations("templatePage"),
  ]);
  const structured = structuredData({
    slug,
    locale,
    name: copy.name,
    home: tPage("breadcrumbHome"),
    templates,
    faq,
  });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 py-14 sm:py-20">
      {structured && (
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
      )}
      <section className="max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase my:tracking-normal my:normal-case">
          {t("label")} · {copy.name}
        </p>
        <h1 className="mt-4 font-display text-4xl leading-tight font-light text-balance md:text-5xl my:leading-[1.5]">
          {copy.h1}
        </h1>
        <p className="mt-6 text-lg text-muted-foreground my:leading-loose">{copy.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href="#templates">
              {t("seeTemplates")}
              <ArrowRight />
            </a>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href={local("/templates")}>{t("allTemplates")}</Link>
          </Button>
        </div>
      </section>

      <section aria-labelledby="why">
        <h2 id="why" className="font-display text-2xl font-light md:text-3xl my:leading-relaxed">
          {t("whyTitle")}
        </h2>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {copy.points.map((p) => (
            <li key={p.title} className="flex flex-col gap-3 panel p-6">
              <span className="grid size-10 place-items-center rounded-full bg-accent text-accent-foreground">
                <Check className="size-5" />
              </span>
              <h3 className="font-semibold my:leading-relaxed">{p.title}</h3>
              <p className="text-sm text-muted-foreground my:leading-loose">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {templates.length > 0 && (
        <section id="templates" aria-labelledby="templates-title" className="scroll-mt-24">
          <h2
            id="templates-title"
            className="font-display text-2xl font-light md:text-3xl my:leading-relaxed"
          >
            {copy.templatesTitle}
          </h2>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((tp) => (
              <Link
                key={tp.id}
                href={local(`/templates/${tp.slug}`)}
                className="group block rounded-xl"
              >
                <div className="transition-transform duration-500 group-hover:-translate-y-1">
                  <TemplatePreview
                    slug={tp.slug}
                    variant={tp.variant}
                    locale={locale}
                    name={tp.name}
                  />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <span className="font-display text-lg">{tp.name}</span>
                  <span className="shrink-0 text-sm font-semibold text-muted-foreground">
                    {tp.paidOnly && tp.priceMmk
                      ? tCreate("priceKs", { price: tp.priceMmk })
                      : tp.isPremium
                        ? null
                        : t("free")}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground my:leading-relaxed">
                  {tp.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
      {faq.length > 0 && (
        <section aria-labelledby="faq-title" className="max-w-3xl">
          <h2
            id="faq-title"
            className="font-display text-2xl font-light md:text-3xl my:leading-relaxed"
          >
            {t("faqTitle")}
          </h2>
          <div className="mt-8 flex flex-col gap-3">
            {faq.map((x) => (
              <details key={x.q} className="group panel px-5 py-1 open:pb-4">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold my:leading-relaxed [&::-webkit-details-marker]:hidden">
                  {x.q}
                  <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="text-muted-foreground my:leading-loose">{x.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
