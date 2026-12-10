/**
 * Occasion pages test against a running dev server: each occasion has a page
 * in Burmese (plain address) and English (/en/...), with its own canonical
 * and language versions, its templates, its questions and answers in the
 * page and in its structured data, links to it from the rest of the site,
 * and entries in the sitemap. The copy itself is checked too: every template
 * it names is real and active.
 *
 * Run:  pnpm test:occasions   (dev server must be running on port 5173)
 * Needs .env (Supabase anon key). Creates nothing.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createClient } from "@supabase/supabase-js";
import { OCCASIONS, OCCASION_FAQ, OCCASION_SLUGS } from "../../content/occasions.ts";
import { isAvailableTemplate } from "../../features/gifts/templates.ts";

const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:5173").replace(/\/$/, "");
const anon = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false } },
);

const lang = (html: string) => /<html[^>]*\slang="([a-z]+)"/.exec(html)?.[1];
const graph = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].flatMap((m) => {
    const d = JSON.parse(m[1]);
    return d["@graph"] ?? [d];
  });
/** React escapes quotes and ampersands in text. */
const escaped = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;");

describe("occasion copy", () => {
  it("names only real, active templates", async () => {
    const { data } = await anon.from("templates").select("slug").eq("is_active", true);
    const active = new Set((data ?? []).map((r) => r.slug));
    for (const slug of OCCASION_SLUGS) {
      for (const t of OCCASIONS[slug].templates) {
        assert.ok(isAvailableTemplate(t), `${slug}: ${t} has a layout`);
        assert.ok(active.has(t), `${slug}: ${t} is active`);
      }
    }
  });

  it("has every text in both languages, and a few questions each", () => {
    for (const slug of OCCASION_SLUGS) {
      for (const locale of ["en", "my"] as const) {
        const c = OCCASIONS[slug][locale];
        for (const key of [
          "title",
          "description",
          "name",
          "h1",
          "intro",
          "templatesTitle",
        ] as const)
          assert.ok(c[key].trim(), `${slug} ${locale} ${key}`);
        assert.equal(c.points.length, 3);
        const faq = OCCASION_FAQ[slug][locale];
        assert.ok(
          faq.length >= 3 && faq.length <= 6,
          `${slug} ${locale} has ${faq.length} questions`,
        );
      }
      assert.equal(
        OCCASION_FAQ[slug].en.length,
        OCCASION_FAQ[slug].my.length,
        `${slug} same questions`,
      );
    }
  });
});

describe("occasion pages", () => {
  for (const slug of OCCASION_SLUGS) {
    it(`${slug}: Burmese and English pages with their templates and answers`, async () => {
      for (const locale of ["my", "en"] as const) {
        const path = locale === "en" ? `/en/occasions/${slug}` : `/occasions/${slug}`;
        const res = await fetch(`${site}${path}`);
        assert.equal(res.status, 200, path);
        const html = await res.text();
        const copy = OCCASIONS[slug][locale];
        assert.equal(lang(html), locale, `${path} language`);
        assert.ok(html.includes(escaped(copy.h1)), `${path} heading`);
        assert.match(
          html,
          new RegExp(`<link rel="canonical" href="[^"]*${path}"`),
          `${path} canonical`,
        );
        assert.match(html, /hrefLang="en" href="[^"]*\/en\/occasions\//, `${path} English version`);
        assert.match(html, /hrefLang="my" href="[^"]*\/occasions\//, `${path} Burmese version`);

        const items = graph(html);
        const list = items.find((x) => x["@type"] === "ItemList");
        assert.equal(
          list?.itemListElement?.length,
          OCCASIONS[slug].templates.length,
          `${path} templates`,
        );
        for (const t of OCCASIONS[slug].templates)
          assert.ok(html.includes(`/templates/${t}"`), `${path} links ${t}`);
        const faq = items.find((x) => x["@type"] === "FAQPage");
        assert.equal(
          faq?.mainEntity?.length,
          OCCASION_FAQ[slug][locale].length,
          `${path} questions`,
        );
        assert.ok(
          items.some((x) => x["@type"] === "BreadcrumbList"),
          `${path} breadcrumbs`,
        );
      }
    });
  }

  it("knows no made-up occasion", async () => {
    const res = await fetch(`${site}/occasions/not-an-occasion`);
    const html = await res.text();
    assert.ok(res.status === 404 || html.includes("NEXT_HTTP_ERROR_FALLBACK;404"));
  });
});

describe("finding the occasion pages", () => {
  it("links every occasion from the home page and the footer, in the page's language", async () => {
    for (const [path, prefix] of [
      ["/", ""],
      ["/en", "/en"],
      ["/privacy", ""],
    ] as const) {
      const html = await (await fetch(`${site}${path}`)).text();
      for (const slug of OCCASION_SLUGS)
        assert.ok(html.includes(`href="${prefix}/occasions/${slug}"`), `${path} links ${slug}`);
    }
  });

  it("links a template page to its occasion", async () => {
    const html = await (await fetch(`${site}/templates/wedding-invitation`)).text();
    assert.ok(html.includes('href="/occasions/wedding"'));
  });

  it("lists both languages of every occasion in the sitemap", async () => {
    const xml = await (await fetch(`${site}/sitemap.xml`)).text();
    for (const slug of OCCASION_SLUGS) {
      assert.ok(xml.includes(`/occasions/${slug}</loc>`), `${slug} Burmese`);
      assert.ok(xml.includes(`/en/occasions/${slug}</loc>`), `${slug} English`);
    }
  });
});
