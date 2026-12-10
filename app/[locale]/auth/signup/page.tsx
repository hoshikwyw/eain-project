import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { getAuthProviders } from "@/lib/auth/providers";
import { isSupabaseConfigured, publicEnv } from "@/lib/env";
import { safeNextPath } from "@/lib/auth/paths";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("signUp") };
}

export default async function SignupPage({ searchParams }: PageProps<"/[locale]/auth/signup">) {
  const t = await getTranslations("auth");
  const params = await searchParams;
  const next = safeNextPath(typeof params.next === "string" ? params.next : null);
  const providers = await getAuthProviders();

  return (
    <AuthShell
      title={t("createAccount")}
      subtitle={t("signupSubtitle")}
      intro={t("signupIntro")}
      reward
    >
      <AuthForm
        mode="signup"
        next={next}
        configured={isSupabaseConfigured()}
        googleClientId={providers.google ? publicEnv.NEXT_PUBLIC_GOOGLE_CLIENT_ID : undefined}
      />
    </AuthShell>
  );
}
