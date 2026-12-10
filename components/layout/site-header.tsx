import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { LocaleToggle } from "@/components/settings/locale-toggle";
import { ThemeToggle } from "@/components/settings/theme-toggle";
import { Button } from "@/components/ui/button";
import { getLocalizedPath, otherLanguageAddress } from "@/i18n/localized";
import { hasSessionCookie } from "@/lib/session-hint";

// Every link in the bar is at least 44px tall to tap, however short its words.
const navLink =
  "inline-flex min-h-11 items-center rounded-lg text-sm text-muted-foreground transition-colors hover:text-foreground";

/**
 * The public site's bar. A signed-in visitor sees "My gifts" where others
 * see "Log in", so the public pages never look as if they were signed out.
 */
export async function SiteHeader() {
  const t = await getTranslations("nav");
  const signedIn = await hasSessionCookie();
  const local = await getLocalizedPath();
  const otherLanguage = await otherLanguageAddress();

  return (
    <header className="sticky top-0 z-40 border-b glass-bar">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:h-[4.5rem]">
        <Link
          href={local("/")}
          aria-label="Eain"
          className="flex min-h-11 min-w-11 shrink-0 items-center rounded-lg"
        >
          <Logo markOnlyOnPhones />
        </Link>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Main">
          <Link href={local("/templates")} className={navLink}>
            {t("templates")}
          </Link>
          <Link href={local("/#how")} className={navLink}>
            {t("howItWorks")}
          </Link>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <LocaleToggle href={otherLanguage} />
          <ThemeToggle />
          <Link
            href={signedIn ? "/dashboard" : "/auth/login"}
            className={`${navLink} px-3 max-sm:hidden`}
          >
            {signedIn ? t("myGifts") : t("login")}
          </Link>
          <Button asChild variant="ink" size="sm" className="px-3.5 sm:px-5">
            <Link href={local("/templates")}>
              {/* Small phones (360px wide is common in Myanmar) get the short label so the bar fits. */}
              <span className="max-[399px]:hidden">{t("createGift")}</span>
              <span className="min-[400px]:hidden">{t("createGiftShort")}</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
