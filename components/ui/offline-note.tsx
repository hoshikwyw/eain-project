"use client";

import { WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useOffline } from "next/offline";

/**
 * A small note at the bottom of the screen while the connection is down.
 * With experimental.useOffline (next.config.ts), page changes and saves wait
 * instead of failing, so the note says they will carry on by themselves.
 * Shown on every page from the root layout; nothing renders while online.
 */
export function OfflineNote() {
  const offline = useOffline();
  const t = useTranslations("offline");
  if (!offline) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[60] flex justify-center px-4"
    >
      <p className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border bg-card/95 px-4 py-3 text-sm shadow-lg backdrop-blur">
        <WifiOff className="size-5 shrink-0 text-primary-ink" aria-hidden="true" />
        <span>
          <span className="font-semibold">{t("title")}</span> {t("text")}
        </span>
      </p>
    </div>
  );
}
