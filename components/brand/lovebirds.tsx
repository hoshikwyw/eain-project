import { srcSetFor } from "@/lib/images";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  /** Load immediately for above-the-fold placements such as the hero. */
  eager?: boolean;
};

/**
 * The Eain lovebirds mascot. Served from public/brand as a plain image and
 * not through the image optimiser, which is quota-limited on the free plan.
 * Source: public/brand/couple.png, processed by scripts/process-brand-images.mjs.
 */
export function Lovebirds({ className, eager }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static brand asset, optimiser bypassed on purpose
    <img
      src="/brand/lovebirds.webp"
      // A 720 px copy for phones; big screens show the bird pair about 30rem wide.
      srcSet={srcSetFor("/brand/lovebirds.webp")}
      sizes="(max-width: 768px) 90vw, 30rem"
      alt=""
      width={990}
      height={906}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={cn("float-slow h-auto w-full select-none", className)}
      draggable={false}
    />
  );
}

/** Single birds for accents: success states, empty states, 404. */
export function Bird({
  variant,
  className,
  sizes = "6rem",
}: {
  variant: "pink" | "blue";
  className?: string;
  /** How wide the bird is shown, so a phone fetches the small copy when it is small. */
  sizes?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static brand asset
    <img
      src={`/brand/bird-${variant}.webp`}
      srcSet={srcSetFor(`/brand/bird-${variant}.webp`)}
      sizes={sizes}
      alt=""
      width={600}
      height={variant === "pink" ? 755 : 734}
      loading="lazy"
      decoding="async"
      className={cn("h-auto w-full select-none", className)}
      draggable={false}
    />
  );
}
