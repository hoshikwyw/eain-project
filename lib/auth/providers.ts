import { isSupabaseConfigured, requireSupabasePublicEnv } from "@/lib/env";

export type AuthProviders = { google: boolean; emailConfirmationOn: boolean };

/**
 * When the settings cannot be read (a network hiccup between this server and
 * Supabase), keep offering Google: the button only appears with a client id
 * anyway, and a sign-in that then fails says so. Hiding it silently made it
 * look broken. Email confirmation is assumed on, as it is in production.
 */
const UNKNOWN: AuthProviders = { google: true, emailConfirmationOn: true };

/**
 * Reads which sign-in methods Supabase Auth has enabled, so the login page
 * only shows buttons that work. Public endpoint, cached for five minutes.
 */
export async function getAuthProviders(): Promise<AuthProviders> {
  if (!isSupabaseConfigured()) return { google: false, emailConfirmationOn: false };
  const { url, anonKey } = requireSupabasePublicEnv();
  try {
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: anonKey },
      next: { revalidate: 300 },
    });
    if (!res.ok) return UNKNOWN;
    const json = (await res.json()) as {
      external?: { google?: boolean };
      mailer_autoconfirm?: boolean;
    };
    return {
      google: Boolean(json.external?.google),
      emailConfirmationOn: json.mailer_autoconfirm === false,
    };
  } catch {
    return UNKNOWN;
  }
}
