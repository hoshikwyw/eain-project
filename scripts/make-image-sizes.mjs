/**
 * Smaller copies of the brand pictures, for phones on slow connections.
 * Pages offer them through srcset (lib/images.ts), so a phone downloads the
 * size it shows and a big screen still gets the original.
 *
 *   node scripts/make-image-sizes.mjs
 *
 * Writes <name>-<width>w.webp next to each original. Run again after adding
 * or changing a picture; lib/images.ts must list the same widths. Copies
 * that already exist and are newer than their original are left alone (a
 * running dev server may be holding them open).
 */
import sharp from "sharp";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const PUBLIC = join(import.meta.dirname, "..", "public");

/** An original, not a copy this script made (name-640w.webp). */
const isOriginal = (f) => /^[a-z0-9-]+\.webp$/.test(f) && !/-\d+w\.webp$/.test(f);

/** Original file → widths to make. Keep in step with lib/images.ts. */
const jobs = [
  ["brand/lovebirds.webp", [720]],
  ["brand/bird-pink.webp", [300]],
  ["brand/bird-blue.webp", [300]],
  ...readdirSync(join(PUBLIC, "brand/illustrations"))
    .filter(isOriginal)
    .map((f) => [`brand/illustrations/${f}`, [640]]),
];

let before = 0;
let after = 0;
let written = 0;
for (const [file, widths] of jobs) {
  const src = join(PUBLIC, file);
  for (const width of widths) {
    const out = src.replace(/\.webp$/, `-${width}w.webp`);
    if (!existsSync(out) || statSync(out).mtimeMs < statSync(src).mtimeMs) {
      await sharp(src)
        .resize({ width, withoutEnlargement: true, kernel: "lanczos3" })
        .webp({ quality: 80, alphaQuality: 90, effort: 6 })
        .toFile(out);
      written++;
    }
    before += statSync(src).size;
    after += statSync(out).size;
  }
}
console.log(
  `${jobs.length} pictures (${written} copies written): ${Math.round(before / 1024)} KB originals → ${Math.round(after / 1024)} KB phone copies`,
);
