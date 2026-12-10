/**
 * Each area hands the browser only some message namespaces
 * (i18n/client-namespaces.ts). This walks the imports from every route file,
 * notes which files run in the browser (a "use client" file and everything it
 * imports), and checks that the namespaces they read are in the set their
 * area receives. A missing namespace would show raw keys on the page.
 *
 * The same walk also keeps zod (about 350 KB of script) out of the browser
 * code of public pages: they are what a first visit on weak data loads.
 *
 *   node --import ./supabase/tests/ts-resolve.mjs --test supabase/tests/client-messages.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import {
  SHARED_CLIENT_NAMESPACES,
  SIGNED_IN_CLIENT_NAMESPACES,
} from "../../i18n/client-namespaces.ts";

const ROOT = resolve(import.meta.dirname, "../..");
const ROUTE_FILE = /^(page|layout|template|loading|error|not-found|global-error|default)\.tsx?$/;

const SHARED: readonly string[] = SHARED_CLIENT_NAMESPACES;
const SIGNED_IN: readonly string[] = [...SHARED, ...SIGNED_IN_CLIENT_NAMESPACES];
/** Route folders and what their client components receive. null means everything. */
const AREAS: { name: string; dirs: string[]; allowed: readonly string[] | null }[] = [
  {
    name: "public",
    dirs: ["app/[locale]/(marketing)", "app/[locale]/g", "app/[locale]/auth"],
    allowed: SHARED,
  },
  {
    name: "signed in",
    dirs: ["app/[locale]/dashboard", "app/[locale]/create", "app/[locale]/try"],
    allowed: SIGNED_IN,
  },
  { name: "admin", dirs: ["app/[locale]/admin"], allowed: null },
];

const source = new Map<string, string>();
const read = (file: string) => {
  if (!source.has(file)) source.set(file, readFileSync(file, "utf8"));
  return source.get(file)!;
};
const directive = (file: string, name: string) =>
  new RegExp(`^\\s*(?:/\\*[\\s\\S]*?\\*/\\s*|//[^\\n]*\\n\\s*)*["']use ${name}["']`).test(
    read(file),
  );

function resolveImport(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith("@/")) base = join(ROOT, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(from), spec);
  else return null;
  for (const ext of ["", ".tsx", ".ts", "/index.tsx", "/index.ts"]) {
    const f = base + ext;
    if (existsSync(f) && statSync(f).isFile() && /\.tsx?$/.test(f)) return f;
  }
  return null;
}

function imports(file: string): string[] {
  const text = read(file);
  const specs = [
    ...text.matchAll(/^\s*import\s+(?!type\b)[^;]*?from\s+["']([^"']+)["']/gm),
    ...text.matchAll(/^\s*export\s+(?!type\b)[^;]*?from\s+["']([^"']+)["']/gm),
    ...text.matchAll(/^\s*import\s+["']([^"']+)["']/gm),
    ...text.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g),
  ].map((m) => m[1]);
  return specs.map((s) => resolveImport(file, s)).filter((f): f is string => f !== null);
}

function namespaces(file: string): { names: string[]; bare: boolean } {
  const text = read(file);
  const names = [...text.matchAll(/useTranslations\(\s*["']([A-Za-z]+)/g)].map((m) => m[1]);
  return { names, bare: /useTranslations\(\s*\)/.test(text) };
}

function routeFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...routeFiles(p));
    else if (ROUTE_FILE.test(entry.name)) out.push(p);
  }
  return out;
}

/** Namespace → the browser-side files that read it, for routes under `dirs`. */
function clientNamespaces(entries: string[]) {
  const seen = new Set<string>();
  const used = new Map<string, Set<string>>();
  const bare = new Set<string>();
  const zod = new Set<string>();
  const visit = (file: string, client: boolean) => {
    if (directive(file, "server")) return; // server actions run on the server
    const inClient = client || directive(file, "client");
    const key = `${file}|${inClient}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (inClient) {
      const found = namespaces(file);
      for (const ns of found.names) {
        if (!used.has(ns)) used.set(ns, new Set());
        used.get(ns)!.add(relative(ROOT, file));
      }
      if (found.bare) bare.add(relative(ROOT, file));
      if (/from\s+["']zod["']/.test(read(file))) zod.add(relative(ROOT, file));
    }
    for (const dep of imports(file)) visit(dep, inClient);
  };
  for (const f of entries) visit(f, false);
  return { used, bare, zod };
}

/** The root layout and the error pages around every route. */
const rootEntries = ["app", "app/[locale]"].flatMap((dir) =>
  readdirSync(join(ROOT, dir))
    .filter((f) => ROUTE_FILE.test(f))
    .map((f) => join(ROOT, dir, f)),
);

test("the root layout and error pages read only the shared texts", () => {
  const { used, bare } = clientNamespaces(rootEntries);
  assert.deepEqual([...bare], [], "a browser-side useTranslations() needs a namespace");
  for (const [ns, files] of used)
    assert.ok(SHARED.includes(ns), `"${ns}" is read in the browser by ${[...files].join(", ")}`);
});

for (const area of AREAS) {
  test(`${area.name} pages get every namespace their browser code reads`, () => {
    const entries = area.dirs.flatMap((d) => routeFiles(join(ROOT, d)));
    assert.ok(entries.length > 0, `no route files under ${area.dirs.join(", ")}`);
    const { used, bare } = clientNamespaces(entries);
    assert.deepEqual([...bare], [], "a browser-side useTranslations() needs a namespace");
    if (area.allowed === null) return;
    for (const [ns, files] of used)
      assert.ok(
        area.allowed.includes(ns),
        `"${ns}" is read in the browser by ${[...files].join(", ")} but ${area.name} pages do not send it (i18n/client-namespaces.ts)`,
      );
  });
}

test("public pages send no zod to the browser", () => {
  const entries = [...rootEntries, ...AREAS[0].dirs.flatMap((d) => routeFiles(join(ROOT, d)))];
  const { zod } = clientNamespaces(entries);
  assert.deepEqual(
    [...zod],
    [],
    "browser code on public pages imports zod; keep constants and types in a zod-free file (see features/gifts/scene.ts)",
  );
});

test("the walk finds the browser code it should", () => {
  // Guards the test itself: if import parsing broke, every area would pass.
  const entries = AREAS[1].dirs.flatMap((d) => routeFiles(join(ROOT, d)));
  const { used, zod } = clientNamespaces(entries);
  for (const ns of ["editor", "dashboard", "gift"]) assert.ok(used.has(ns), `expected "${ns}"`);
  // The editor checks drafts in the browser, so the signed-in walk must see zod.
  assert.ok(zod.size > 0, "expected the editor to import zod");
});
