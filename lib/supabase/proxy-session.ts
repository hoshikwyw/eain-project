import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, requireSupabasePublicEnv } from "@/lib/env";

/**
 * Refreshes the auth session cookie on every matched request and reports
 * whether a user is signed in. Used by proxy.ts, which passes `respond` to
 * send the request on to its language route; refreshed cookies are copied
 * onto that response.
 */
export async function updateSession(
  request: NextRequest,
  respond: (request: NextRequest) => NextResponse = (req) => NextResponse.next({ request: req }),
) {
  let response = respond(request);

  if (!isSupabaseConfigured()) {
    return { response, user: null };
  }

  const { url, anonKey } = requireSupabasePublicEnv();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = respond(request);
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // getUser() validates the token with Supabase Auth. Do not use getSession() here.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { response, user };
}
