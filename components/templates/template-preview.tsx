"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { palettes } from "@/components/gift/palettes";
import type { ThemeVariant } from "@/features/gifts/schemas";
import { sampleGift } from "@/features/gifts/sample-gift";
import { getTemplateStyle } from "@/features/gifts/templates";

/**
 * The renderer and every card design come in their own script, fetched when
 * the first miniature comes near the screen: a first visit to the home page
 * or the template list shows text without waiting for it.
 */
const GiftView = dynamic(() => import("@/components/gift/gift-view").then((m) => m.GiftView), {
  ssr: false,
});

type Props = { slug: string; variant: ThemeVariant; locale: "en" | "my"; name: string };

/**
 * Miniature of a template: the real renderer with the template's starting
 * sections and sample photos, scaled to the card's width like any gift and cropped to a 4:3
 * window, fading out where it is cut off. Templates without a layout in code fall back to a palette swatch.
 *
 * The miniature is drawn only in the browser, once the card is near the
 * screen. Until then the card shows the template's colours. A full gift per
 * card made the template list hundreds of kilobytes of HTML, which is slow
 * on a phone connection, and the miniature is decoration (aria-hidden): the
 * template's name and description are text beside it.
 */
export function TemplatePreview({ slug, variant, locale, name }: Props) {
  const sample = useMemo(() => sampleGift(slug, locale), [slug, locale]);
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = frame.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  if (!sample) {
    return (
      <div
        style={palettes[variant]}
        className="flex aspect-[4/3] items-end rounded-xl p-4 text-[color:var(--t-fg)] [background:var(--t-bg)]"
      >
        <span className="font-display text-xl font-semibold">{name}</span>
      </div>
    );
  }

  return (
    // The thin frame keeps a pale template visible on a pale page; the picture inside fades out at its cut-off edge.
    <div ref={frame} aria-hidden="true" className="rounded-xl ring-1 ring-border/70">
      <div
        style={palettes[variant]}
        className="relative aspect-[4/3] overflow-hidden rounded-xl [mask-image:linear-gradient(to_bottom,black_calc(100%-3rem),transparent)] [background:var(--t-bg)]"
      >
        {near && (
          <div className="pointer-events-none select-none">
            <GiftView
              sections={sample.sections}
              media={sample.media}
              variant={variant}
              style={getTemplateStyle(slug)}
              recipientName=""
              senderName=""
              compact
              inert
            />
          </div>
        )}
      </div>
    </div>
  );
}
