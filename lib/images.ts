/**
 * Phone-sized copies of the brand pictures (made by
 * scripts/make-image-sizes.mjs). srcSetFor() lists them with the original,
 * so the browser downloads the size it will show: a phone on a slow
 * connection gets the small copy, a big or sharp screen the original.
 */

/** Pictures with a smaller copy, by path pattern: [width of the copy, width of the original]. */
const SIZES: [RegExp, number, number][] = [
  [/^\/brand\/lovebirds\.webp$/, 720, 990],
  [/^\/brand\/bird-(pink|blue)\.webp$/, 300, 600],
  [/^\/brand\/illustrations\/[a-z0-9-]+\.webp$/, 640, 1200],
];

/** The srcset for a brand picture, or undefined when it has no smaller copy (photos, other files). */
export function srcSetFor(src: string): string | undefined {
  for (const [pattern, small, full] of SIZES) {
    if (pattern.test(src))
      return `${src.replace(/\.webp$/, `-${small}w.webp`)} ${small}w, ${src} ${full}w`;
  }
  return undefined;
}

/** The smaller copy itself, for places that take one address (thumbnails). */
export function smallCopy(src: string): string {
  for (const [pattern, small] of SIZES) {
    if (pattern.test(src)) return src.replace(/\.webp$/, `-${small}w.webp`);
  }
  return src;
}
