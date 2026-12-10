"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { setLocale } from "@/i18n/actions";

type Props = {
  /**
   * The same page in the other language, on public pages that have one
   * (i18n/public-urls.ts). The switch is then a real link, which search
   * engines can follow too.
   */
  href?: string | null;
};

export function LocaleToggle({ href }: Props) {
  const locale = useLocale();
  const t = useTranslations("settings");
  const [pending, startTransition] = useTransition();

  const next = locale === "en" ? "my" : "en";
  const label = next === "my" ? t("switchToBurmese") : t("switchToEnglish");

  if (href) {
    return (
      <Button asChild variant="secondary" size="sm" aria-disabled={pending || undefined}>
        <a
          href={href}
          hrefLang={next}
          lang={next}
          aria-label={t("language")}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();
            // Save the choice first: the plain (Burmese) address sends someone
            // whose cookie says English back to /en.
            startTransition(async () => {
              await setLocale(next);
              window.location.assign(href + window.location.search + window.location.hash);
            });
          }}
        >
          {label}
        </a>
      </Button>
    );
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      lang={next}
      aria-label={t("language")}
      disabled={pending}
      onClick={() => startTransition(() => setLocale(next))}
    >
      {label}
    </Button>
  );
}
