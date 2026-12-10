/**
 * Template pages test against a running dev server: each template has a
 * public page that shows the receiver's view and the way to start from it,
 * premium ones point at the buy page with their kyat price, made-up names are not found, and the
 * sitemap lists the pages.
 *
 * Run:  pnpm test:templates   (dev server must be running on port 5173)
 * Needs .env.local. Creates nothing.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { TEMPLATES_WITHOUT_ILLUSTRATION, templates } from "../../features/gifts/templates.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:5173").replace(/\/$/, "");

const anon = createClient(url, anonKey, { auth: { persistSession: false } });

/** A page decided while streaming carries its 404 as a marker in a 200 body. */
const notFound = (res: Response, html: string) =>
  res.status === 404 || html.includes("NEXT_HTTP_ERROR_FALLBACK;404");

describe("template pages", () => {
  let free: { slug: string; name_en: string };
  let premium: { slug: string; name_en: string; price_mmk: number | null };

  before(async () => {
    const { data } = await anon
      .from("templates")
      .select("slug, name_en, is_premium, price_mmk")
      .eq("is_active", true)
      .order("sort_order");
    free = data!.find((t) => !t.is_premium && t.slug !== "blank")!;
    premium = data!.find((t) => t.is_premium && t.slug !== "night-garden")!;
  });

  it("shows a free template with its name and a way to try it", async () => {
    const res = await fetch(`${site}/en/templates/${free.slug}`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, new RegExp(`<title>[^<]*${free.name_en}`));
    assert.match(html, /<h1[^>]*>[^<]*/);
    assert.ok(html.includes(`href="/try/${free.slug}"`), "try link");
    assert.ok(html.includes("Open Your Gift"), "the receiver's closed gift");
    assert.ok(!html.includes(`href="/create?template=${free.slug}"`), "no unlock link");
  });

  it("points a premium template at the buy page, priced in kyat", async () => {
    const res = await fetch(`${site}/en/templates/${premium.slug}`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes(`href="/dashboard/buy/${premium.slug}"`), "buy link");
    assert.ok(html.includes("How to buy"), "buy wording");
    const price = `${new Intl.NumberFormat("en").format(premium.price_mmk ?? 0)} Ks`;
    assert.ok(html.includes(price), `price ${price}`);
    assert.ok(!/Unlock for d+ points/.test(html), "no points price");
    assert.ok(!html.includes(`href="/try/${premium.slug}"`), "no try link");
  });

  it("knows no template by a made-up name", async () => {
    const res = await fetch(`${site}/templates/not-a-template`);
    assert.ok(notFound(res, await res.text()));
  });

  it("offers a preview on every card in the library", async () => {
    const res = await fetch(`${site}/en/templates`);
    assert.equal(res.status, 200);
    const html = await res.text();
    const { data } = await anon.from("templates").select("name_en").eq("is_active", true);
    // React escapes quotes in attributes ("We've" becomes "We&#x27;ve").
    const escaped = (text: string) => text.replace(/'/g, "&#x27;").replace(/"/g, "&quot;");
    for (const t of data!) {
      assert.ok(
        html.includes(`aria-label="Preview ${escaped(t.name_en)}"`),
        `preview button for ${t.name_en}`,
      );
    }
    // The miniatures are drawn in the browser once a card is near the screen,
    // so the page itself stays small on a phone connection.
    assert.ok(html.length < 400_000, `library page is ${html.length} bytes`);
  });

  it("the home page introduces invitations and links to them", async () => {
    const home = await (await fetch(`${site}/en`)).text();
    assert.ok(home.includes("Invite everyone."), "the section is there");
    assert.ok(
      home.includes("/templates?category=invitations"),
      "leads to the invitation templates",
    );
    // Thumbnails sit inside links, so the cards they picture must carry none of their own.
    assert.ok(!home.includes("google.com/maps"), "no links inside the template thumbnails");
    const res = await fetch(`${site}/templates?category=invitations`);
    assert.equal(res.status, 200, "the library takes the category in its address");
  });

  it("shows the invitations with their details and RSVP answers", async () => {
    const library = await (await fetch(`${site}/en/templates`)).text();
    assert.ok(library.includes("Invitations"), "the category is in the library");
    assert.ok(library.includes("Party Invitation"), "the party invitation is listed");
    // The preview itself is drawn in the browser; the page's facts come from the same registry.
    const page = await (await fetch(`${site}/en/templates/party-invitation`)).text();
    assert.ok(page.includes("Party Invitation"), "the template page names it");
    assert.ok(
      page.includes("7 sections"),
      "cover, event details, message, name, RSVP, headcount and closing",
    );
    assert.ok(page.includes("Try it free"), "a free invitation can be tried");
  });

  it("lists the template pages in the sitemap", async () => {
    const res = await fetch(`${site}/sitemap.xml`);
    assert.equal(res.status, 200);
    const xml = await res.text();
    assert.ok(xml.includes(`/templates/${free.slug}</loc>`), "free template page");
    assert.ok(xml.includes(`/templates/${premium.slug}</loc>`), "premium template page");
    assert.ok(!xml.includes("/g/"), "no gift pages");
    // Both languages, each pointing at the other (hreflang).
    assert.ok(xml.includes(`/en/templates/${free.slug}</loc>`), "the English address too");
    assert.ok(xml.includes('hreflang="my"') && xml.includes('hreflang="en"'), "language versions");
  });
});

describe("an address per language", () => {
  const lang = (html: string) => /<html[^>]*\slang="([a-z]+)"/.exec(html)?.[1];

  it("serves Burmese at the plain address and English under /en", async () => {
    const my = await (await fetch(`${site}/templates`)).text();
    assert.equal(lang(my), "my");
    assert.match(my, /<link rel="canonical" href="[^"]*\/templates"/);
    assert.match(my, /hrefLang="en" href="[^"]*\/en\/templates"/);
    const en = await (await fetch(`${site}/en/templates`)).text();
    assert.equal(lang(en), "en");
    assert.match(en, /<link rel="canonical" href="[^"]*\/en\/templates"/);
    assert.match(en, /hrefLang="my" href="[^"]*\/templates"/);
    assert.ok(en.includes('href="/en/templates/'), "English pages link to English pages");
  });

  it("sends someone who chose English to the English address, and remembers it", async () => {
    const res = await fetch(`${site}/privacy?x=1`, {
      headers: { Cookie: "EAIN_LOCALE=en" },
      redirect: "manual",
    });
    assert.equal(res.status, 307);
    assert.match(res.headers.get("location") ?? "", /\/en\/privacy\?x=1$/);
    const en = await fetch(`${site}/en/contact`, { redirect: "manual" });
    assert.match(en.headers.get("set-cookie") ?? "", /EAIN_LOCALE=en/);
  });

  it("has no English address for private pages", async () => {
    const res = await fetch(`${site}/en/dashboard`, { redirect: "manual" });
    assert.equal(res.status, 307);
    assert.match(res.headers.get("location") ?? "", /\/dashboard$/);
  });
});

describe("what search engines and link previews read", () => {
  const ld = (html: string) =>
    [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) =>
      JSON.parse(m[1]),
    );

  it("describes a paid template as a product priced in kyat, with breadcrumbs", async () => {
    const html = await (await fetch(`${site}/en/templates/wedding-invitation`)).text();
    const graph = ld(html).flatMap((d) => d["@graph"] ?? [d]);
    const product = graph.find((x) => x["@type"] === "Product");
    assert.ok(product, "a Product");
    assert.equal(product.offers?.priceCurrency, "MMK");
    assert.ok(product.offers.price > 0, "its kyat price");
    const crumbs = graph.find((x) => x["@type"] === "BreadcrumbList");
    assert.equal(crumbs?.itemListElement?.length, 3);
    assert.match(crumbs.itemListElement[2].item, /\/en\/templates\/wedding-invitation$/);
  });

  it("gives every public page a preview picture, a template its own scene", async () => {
    const image = (html: string) => /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1];
    assert.match(image(await (await fetch(`${site}/`)).text()) ?? "", /\/opengraph-image\.png$/);
    assert.match(
      image(await (await fetch(`${site}/templates/wedding-invitation`)).text()) ?? "",
      /\/brand\/illustrations\/wedding-invitation\.webp$/,
    );
  });

  it("keeps sign-in pages out of search, and lets crawlers see that", async () => {
    const html = await (await fetch(`${site}/auth/login`)).text();
    assert.match(html, /<meta name="robots" content="noindex/);
    const robots = await (await fetch(`${site}/robots.txt`)).text();
    assert.ok(!robots.includes("Disallow: /auth"), "sign-in pages are not blocked");
    assert.ok(robots.includes("Disallow: /dashboard\n"), "bare /dashboard is covered");
  });

  it("has an illustration for every template that does not say it has none", async () => {
    for (const slug of Object.keys(templates)) {
      const file = `public/brand/illustrations/${slug}.webp`;
      assert.equal(existsSync(file), !TEMPLATES_WITHOUT_ILLUSTRATION.has(slug), file);
    }
  });
});
