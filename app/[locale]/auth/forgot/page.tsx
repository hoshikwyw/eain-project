import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotForm } from "@/components/auth/forgot-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.forgot");
  return { title: t("title") };
}

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<"/[locale]/auth/forgot">) {
  const t = await getTranslations("auth.forgot");
  const params = await searchParams;
  return (
    <AuthShell title={t("title")} subtitle={t("subtitle")}>
      <ForgotForm expired={params.notice === "expired"} />
    </AuthShell>
  );
}
