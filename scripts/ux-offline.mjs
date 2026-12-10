/**
 * Slow and offline checks in a real browser (Chrome or Edge on this machine),
 * against a running site. They cover what keeps Eain usable on weak Myanmar
 * mobile data:
 *
 *   1. Phone-sized pictures: a 390 px phone never downloads full-size brand art.
 *   2. Dropped connection: the offline note shows and a page change finishes
 *      by itself when the connection is back (experimental.useOffline).
 *   3. Service worker (production builds only): a gift opened earlier opens
 *      and unwraps with no signal; pages never opened, and private pages,
 *      show /offline.html instead of the browser's error.
 *   4. Slow connection: how long the home page takes on throttled mobile data,
 *      first visit and repeat visit (reported, not judged).
 *
 *   pnpm ux:offline                              # http://localhost:5173
 *   pnpm ux:offline --base https://eain-delta.vercel.app
 *
 * Part 3 needs a production build (`next start`) or the live site; on a dev
 * server it is skipped. It opens the newest published gift, found with
 * SUPABASE_SERVICE_ROLE_KEY from .env; without it that step is skipped.
 * Exits 1 when a check fails.
 */
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const BASE = opt("base", "http://localhost:5173").replace(/\/$/, "");
const BROWSERS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];
const PHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  reducedMotion: "reduce",
};
const OFFLINE_TITLE = /အင်တာနက် မရှိပါ/;

let failures = 0;
const pass = (label, detail = "") => console.log(`  ✔ ${label}${detail ? `  (${detail})` : ""}`);
const fail = (label, detail = "") => {
  failures++;
  console.log(`  ✖ ${label}${detail ? `  (${detail})` : ""}`);
};
const skip = (label, why) => console.log(`  – ${label}: skipped, ${why}`);
const check = (ok, label, detail) => (ok ? pass(label, detail) : fail(label, detail));

const browser = await chromium.launch({ executablePath: BROWSERS.find(existsSync) });

/* 1. Phone-sized pictures */
console.log("\nPhone-sized pictures (390 px, 2x)");
for (const [path, budgetKb] of [
  ["/", 250],
  ["/templates", 300],
]) {
  const ctx = await browser.newContext(PHONE);
  const page = await ctx.newPage();
  const got = {};
  page.on("response", async (r) => {
    const u = new URL(r.url());
    if (u.origin === BASE && u.pathname.startsWith("/brand/")) {
      try {
        got[u.pathname] = (await r.body()).length;
      } catch {
        // A response without a body (a redirect) has nothing to weigh.
      }
    }
  });
  await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 180000 });
  for (let y = 0; y < 12000; y += 700) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(200);
  }
  await page.waitForLoadState("networkidle");
  const full = Object.keys(got).filter(
    (p) =>
      /\/(lovebirds|bird-(pink|blue)|illustrations\/[a-z0-9-]+)\.webp$/.test(p) &&
      !/-\d+w\.webp$/.test(p),
  );
  const kb = Math.round(Object.values(got).reduce((a, b) => a + b, 0) / 1024);
  check(
    full.length === 0,
    `${path}: no full-size brand pictures`,
    full.join(", ") || "phone copies only",
  );
  check(kb <= budgetKb, `${path}: brand pictures within ${budgetKb} KB`, `${kb} KB`);
  await ctx.close();
}

/* 2. Dropped connection */
console.log("\nDropped connection");
{
  const ctx = await browser.newContext(PHONE);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 180000 });
  await ctx.setOffline(true);
  await page.evaluate(() =>
    document.querySelector('footer a[href="/privacy"], footer a[href="/en/privacy"]')?.click(),
  );
  await page.waitForTimeout(3000);
  const note = page.locator('[role="status"]').filter({ hasText: /အင်တာနက်|offline/i });
  check((await note.count()) > 0, "the offline note shows");
  check(
    !/\/privacy$/.test(new URL(page.url()).pathname),
    "the page change waits instead of failing",
  );
  await ctx.setOffline(false);
  const arrived = await page
    .waitForURL((u) => /\/privacy$/.test(u.pathname), { timeout: 30000 })
    .then(() => true)
    .catch(() => false);
  check(arrived, "it finishes by itself once back online");
  await page.waitForTimeout(2000);
  check((await note.count()) === 0, "the note goes away");
  check(errors.length === 0, "no page errors", errors[0]);
  await ctx.close();
}

/* 3. Service worker */
console.log("\nService worker (opened gifts with no signal)");
{
  const ctx = await browser.newContext(PHONE);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 180000 });
  const registered = await page.evaluate(() =>
    Promise.race([
      navigator.serviceWorker?.ready.then(() => true),
      new Promise((r) => setTimeout(() => r(false), 8000)),
    ]),
  );
  if (!registered) {
    skip("all service worker checks", "no worker registered (it runs in production builds only)");
  } else {
    await page.reload({ waitUntil: "networkidle" });
    check(
      await page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
      "the worker controls the page",
    );
    const sw = await page.request.get(BASE + "/sw.js");
    check(/no-cache/.test(sw.headers()["cache-control"] ?? ""), "sw.js is always fetched fresh");

    let token = null;
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const admin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        {
          auth: { persistSession: false },
        },
      );
      const { data } = await admin
        .from("gifts")
        .select("share_token")
        .eq("status", "published")
        .not("share_token", "is", null)
        .order("updated_at", { ascending: false })
        .limit(1);
      token = data?.[0]?.share_token ?? null;
    }
    if (token) await page.goto(`${BASE}/g/${token}`, { waitUntil: "networkidle" });
    await page.goto(BASE + "/occasions/wedding", { waitUntil: "networkidle" });

    await ctx.setOffline(true);
    if (!token)
      skip("opening a gift offline", "no published gift found (needs SUPABASE_SERVICE_ROLE_KEY)");
    else {
      await page.goto(`${BASE}/g/${token}`, { waitUntil: "load", timeout: 30000 });
      check(!OFFLINE_TITLE.test(await page.title()), "a gift opened earlier opens with no signal");
      const open = page
        .getByRole("button", { name: /Open Your Gift|Open the invitation|ဖွင့်/ })
        .first();
      if (await open.count()) {
        await open.click();
        await page.waitForTimeout(3500);
      }
      const words = (await page.evaluate(() => document.body.innerText)).trim().length;
      check(words > 80, "…and unwraps to its content", `${words} characters of text`);
    }
    await page.goto(BASE + "/occasions/wedding", { waitUntil: "load", timeout: 30000 });
    check(
      !OFFLINE_TITLE.test(await page.title()),
      "a public page visited earlier shows its stored copy",
    );
    for (const path of ["/occasions/love", "/dashboard"]) {
      await page.goto(BASE + path, { waitUntil: "load", timeout: 30000 });
      // Chrome can still report "Loading …" as the title for a moment after load.
      const shown = await page
        .waitForFunction((re) => new RegExp(re).test(document.title), OFFLINE_TITLE.source, {
          timeout: 5000,
        })
        .then(() => true)
        .catch(() => false);
      check(shown, `${path} with no signal shows the offline page`, await page.title());
    }
    await ctx.setOffline(false);
    check(errors.length === 0, "no page errors", errors[0]);
  }
  await ctx.close();
}

/* 4. Slow connection */
console.log("\nSlow connection (400 ms latency, 400 kbit/s down: weak mobile data)");
{
  const ctx = await browser.newContext(PHONE);
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 400,
    downloadThroughput: 50 * 1024,
    uploadThroughput: 32 * 1024,
  });
  const visit = async () => {
    const t = Date.now();
    await page.goto(BASE + "/", { waitUntil: "load", timeout: 180000 });
    const loaded = Date.now() - t;
    const fcp = await page.evaluate(() =>
      Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0),
    );
    return { loaded, fcp };
  };
  const first = await visit();
  console.log(
    `  · first visit: text on screen after ${(first.fcp / 1000).toFixed(1)} s, fully loaded after ${(first.loaded / 1000).toFixed(1)} s`,
  );
  const again = await visit();
  console.log(
    `  · repeat visit: text on screen after ${(again.fcp / 1000).toFixed(1)} s, fully loaded after ${(again.loaded / 1000).toFixed(1)} s`,
  );
  await ctx.close();
}

await browser.close();
console.log(failures ? `\n${failures} check(s) failed.` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
