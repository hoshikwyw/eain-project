import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { GiftReveal } from "@/components/gift/gift-reveal";
import { GiftView } from "@/components/gift/gift-view";
import { SceneFrame } from "@/components/scene/scene-frame";
import { getPublicGift } from "@/features/gifts/public";
import { isAvailableTemplate, isInvitationDesign } from "@/features/gifts/templates";
import { rsvpClosed, rsvpDeadline } from "@/features/gifts/rsvp";
import { sceneConfig } from "@/features/gifts/scene";
import { GiftUnavailable } from "./unavailable";

/** The same picture for every gift: a wrapped present, made by scripts/compose-gift-preview.mjs. */
const PREVIEW_IMAGE = "/brand/gift-preview.png";
/** And for every invitation: an envelope, made by scripts/compose-invitation-preview.mjs. */
const INVITATION_IMAGE = "/brand/invitation-preview.png";

/**
 * Generic metadata on purpose: chat apps fetch this for link previews, and
 * the preview must never reveal the message, names or photos. Every gift
 * link shows the same title, line and picture of a present.
 */
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/g/[token]">): Promise<Metadata> {
  const { token } = await params;
  const t = await getTranslations("gift");
  // The same cached read the page makes. Only the kind of card reaches the preview, never its words.
  const gift = await getPublicGift(token);
  const invitation = Boolean(gift && isInvitationDesign(gift.style.design));
  const title = invitation ? t("invitation.share") : t("previewShare");
  const description = invitation ? t("invitation.shareDescription") : t("previewDescription");
  const image = invitation ? INVITATION_IMAGE : PREVIEW_IMAGE;
  return {
    title: invitation ? t("invitation.previewTitle") : t("previewTitle"),
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      siteName: "Eain",
      type: "website",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: invitation ? t("invitation.previewImageAlt") : t("previewImageAlt"),
        },
      ],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function PublicGiftPage({ params }: PageProps<"/[locale]/g/[token]">) {
  const { token } = await params;
  const gift = await getPublicGift(token);

  if (!gift) return <GiftUnavailable />;

  const t = await getTranslations("gift");
  // Past the host's RSVP deadline the card shows the date and takes no replies.
  const deadline = rsvpDeadline(gift.sections);
  const closedOn = rsvpClosed(deadline) ? (deadline ?? undefined) : undefined;
  // A free template opens for them to try right away; a premium one is only shown in the library.
  const tryHref =
    isAvailableTemplate(gift.templateSlug) && !gift.templatePremium
      ? `/try/${gift.templateSlug}`
      : "/templates";

  return (
    <GiftReveal
      token={token}
      tryHref={tryHref}
      questions={gift.questions}
      opening={gift.opening}
      variant={gift.variant}
      colors={gift.colors}
      recipientName={gift.recipientName}
      invitation={isInvitationDesign(gift.style.design)}
      closedOn={closedOn}
    >
      {gift.style.scene ? (
        // A scene template: the animation plays in a tall, phone-shaped frame.
        <div className="mx-auto h-[min(86svh,46rem)] w-full max-w-md overflow-hidden rounded-3xl shadow-soft">
          <SceneFrame
            kind={gift.style.scene}
            title={t("sceneTitle")}
            config={sceneConfig(
              gift.sections,
              gift.scene,
              { recipient: gift.recipientName, sender: gift.senderName },
              t("tapToBloom"),
            )}
          />
        </div>
      ) : (
        <GiftView
          sections={gift.sections}
          media={gift.media}
          variant={gift.variant}
          colors={gift.colors}
          stickers={gift.stickers}
          style={gift.style}
          recipientName={gift.recipientName}
          senderName={gift.senderName}
          animate
          questionMode="answer"
          calendarBase={`/api/g/${token}/calendar`}
        />
      )}
    </GiftReveal>
  );
}
