# Eain Local Setup

## Run the site

```
pnpm install
pnpm dev
```

The site opens at http://localhost:5173. Port 5173 is set in the `dev` script in package.json.

Other scripts: `pnpm typecheck`, `pnpm lint`, `pnpm format`, `pnpm build`.

## Services by part

Everything is free tier. Nothing is paid.

| Part                     | Service                   | Needed for                                 | Cost |
| ------------------------ | ------------------------- | ------------------------------------------ | ---- |
| A. Foundation            | None                      | Landing page, theme, language              | $0   |
| B. Accounts and database | Supabase (hosted, free)   | Sign up, log in, gifts, purchases          | $0   |
| B. Accounts              | Google Cloud OAuth client | "Continue with Google" button              | $0   |
| C onward                 | Same Supabase project     | Photos (Storage), responses, notifications | $0   |
| Deploy                   | Vercel Hobby              | Public URL such as eain.vercel.app         | $0   |
| Later, optional          | PostHog free tier         | Product analytics                          | $0   |

Not needed: Docker, a custom domain, an email provider, a payment provider.

## Part B: Supabase setup (do this before Part B starts)

1. Create an account at supabase.com and a new project. Region: Singapore is closest to Myanmar.
2. Save the database password somewhere safe. It is shown once.
3. In the project, open Settings, then API. Copy three values into `.env.local` (copy `.env.example` first):
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_ROLE_KEY` (server only, never sent to the browser)
4. In Authentication, then Providers, then Email: decide whether "Confirm email" is on. The production project has it on. The free built-in mailer allows only a few emails per hour, and Eain shows a friendly message when that limit is hit. Either way, set the two email templates as described in "Email links" below, so the links open on this site.
5. In Authentication, then URL Configuration: set Site URL (email links are built from it, so once deployed this is the production URL) and add `http://localhost:5173/**` to Redirect URLs. Add the Vercel URL with `/**` later.
6. Apply the migrations in `supabase/migrations` with the Supabase CLI. No Docker is needed for these commands:

```
pnpm dlx supabase login
pnpm dlx supabase link --project-ref <your-project-ref>
pnpm dlx supabase db push
```

The project ref is the part before `.supabase.co` in the project URL. Login opens the browser for a personal access token.

**If the CLI cannot reach the database** (the direct host is IPv6 only, and some networks also block the pooler), run the migrations by hand instead: `powershell -File scripts/combine-migrations.ps1` writes `supabase/ALL_MIGRATIONS.sql`. Paste that file into the Supabase SQL editor and run it once on an empty project. It records the versions, so a later `db push` skips them. For a new migration added afterwards, paste only that file's contents.

7. Restart `pnpm dev` so the new `.env.local` is read. Sign up at http://localhost:5173/auth/signup. The new profile starts with no points: points were retired (migration 0028) and premium templates are sold in kyat.

8. Run the tests. They work against this Supabase project and the running dev server, create throwaway users (emails ending in `@example.com`) and delete them at the end. The env values are read from `.env.local`, or from `.env` if that is the file you use.

```
pnpm test              # every test file, one after the other
pnpm test:rls          # no user can reach another user's data
pnpm test:core         # create, publish, open, reply
pnpm test:media        # photo uploads
pnpm test:responses    # replies and questions
pnpm test:styles       # custom colours, text styles and stickers
pnpm test:prelaunch    # password reset pages, the shared step, the daily purge
pnpm test:account      # daily earn cap, deleting an account
pnpm test:admin        # reports and moderation
pnpm test:admin-users  # admin user pages; needs the admin site (pnpm dev:both)
```

If a run is interrupted, `pnpm cleanup:test-users` lists the throwaway users left behind and `pnpm cleanup:test-users --yes` removes them.

The purge check in `test:prelaunch` runs only when `CRON_SECRET` is set, and then it runs the real purge: any gift in this database deleted more than 30 days ago is removed for good. If this database is also your production database, that is what the daily job does anyway, a few hours early.

9. To make yourself an admin later, run in the Supabase SQL editor:

```
update public.profiles set role = 'admin' where id = '<your-user-id>';
```

A second Supabase project for production can be created later with the same steps.

## Part B: Google sign-in (optional but recommended)

The app already contains the button. It is drawn by Google's own sign-in library: the browser gets a token from Google and our server finishes the sign-in with Supabase, so the browser never has to reach the Supabase host (some networks, Myanmar among them, cannot). The login page shows the button only once Supabase reports the provider as enabled and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set.

1. Google Cloud Console (console.cloud.google.com): create a project, then APIs & Services, then OAuth consent screen. Choose External, fill app name "Eain", your support email and developer email. Add test users while the app is in testing mode, or publish it.
2. APIs & Services, then Credentials, then Create credentials, then OAuth client ID, type Web application.
   - Authorized JavaScript origins: `http://localhost:5173`, and every origin the site is served from (the Vercel URL, the admin URL, your own domain). Google's button refuses to work from an origin that is not listed.
   - Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`. The exact value is shown in Supabase under Authentication, Sign In / Providers, Google.
3. Copy the Client ID and Client secret into that Supabase Google provider screen, paste the same Client ID into its **Authorized Client IDs** field (that is what lets Supabase accept Google's token), and turn the provider on.
4. Nothing in URL Configuration is needed for Google: the token flow has no redirect.
5. Put the Client ID in `.env.local` as `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, and in the Vercel project settings.
6. Reload the login page. The Google button appears within five minutes, or immediately after restarting `pnpm dev`.

A Google sign-up creates the profile through the same trigger as email sign-up, using the Google name and picture.

Facebook sign-in is deferred. It needs Meta business verification.

## Email links (confirmation and password reset)

Supabase's default email templates link to the Supabase host first, which some networks (Myanmar among them) cannot reach, so the link times out. Point the links at this site instead: the server checks the token with Supabase and signs the person in. These links work once, on any device, and need nothing in Redirect URLs.

Supabase only lets you edit templates once a custom SMTP provider is set (the built-in mailer always uses the default templates, which link to the Supabase host). A free provider is enough:

1. Make a free account at brevo.com (300 emails a day). Under Senders, add and verify the address the emails will come from (a Gmail address works). Under SMTP & API, create an SMTP key.
2. In Supabase, Authentication, Emails, SMTP Settings: turn on custom SMTP. Sender email: the verified address. Sender name: Eain. Host `smtp-relay.brevo.com`, port `587`, username: your Brevo login email, password: the SMTP key. Save.
3. Authentication, Rate Limits: custom SMTP starts at 30 emails an hour; raise it if needed.

Then, in Authentication, Emails, Templates, replace the link in these two templates. The wording around it is yours to change.

Confirm signup:

```html
<h2>Confirm your email</h2>
<p>Tap the link below to confirm your Eain account.</p>
<p>
  <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">Confirm my email</a>
</p>
```

Reset password:

```html
<h2>Reset your password</h2>
<p>Tap the link below to choose a new password for your Eain account.</p>
<p>
  <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery"
    >Choose a new password</a
  >
</p>
```

`{{ .SiteURL }}` is the Site URL under URL Configuration, so emails sent while you develop locally open the production site. To exercise the flow locally without any email, run `pnpm test:email-links`: it makes the same token hashes through the admin API. The older `{{ .ConfirmationURL }}` links still work through `/auth/callback`, but only in the browser that asked for them and only where the Supabase host is reachable. Magic Link, Invite and Change Email are not used.

## Working where Supabase is blocked (Myanmar)

On some networks, Myanmar among them, `*.supabase.co` times out unless the person uses a VPN. Eain is built so that the browser never needs that host; only our server talks to Supabase:

- Pages, sign-in, data and uploads go through this site (server components, server actions and `/api` routes). There is no browser-side Supabase client.
- "Continue with Google" uses Google's own sign-in library and an ID token; the server finishes the sign-in. No redirect through Supabase.
- Photos are signed on the server and served from `/media/...` on this site; `next.config.ts` forwards those requests to Supabase storage.
- The links in confirmation and reset emails open `/auth/confirm` on this site (templates above). This needs custom SMTP, because the default templates link to the Supabase host.
- Google profile photos are served from `/avatar/g/...` on this site; `next.config.ts` forwards them to `lh3.googleusercontent.com`, so a slow or blocked Google photo host never leaves an empty avatar.
- Product analytics are sent from the server after the response is finished (`lib/analytics.ts`), so a slow analytics service never delays a page.
- When the connection drops, page changes and saves wait and retry (`experimental.useOffline` in `next.config.ts`; a note shows from `components/ui/offline-note.tsx`), and photo uploads and RSVP replies do the same through `lib/fetch-when-online.ts`.
- A service worker (`public/sw.js`, registered in production only by `components/pwa/service-worker.tsx`) keeps the site's code, fonts and pictures on the phone, plus the last 20 gifts opened there (30 days) and their photos, so an opened gift opens again with no signal. Dashboard, editor, sign-in, admin and `/api` are never stored. With nothing stored, `/offline.html` shows. Change `VERSION` in `sw.js` when its behaviour changes. To test it, run a production build (`next start`); in development the worker is removed on purpose.

`pnpm test:reachability` renders the public, creator and receiver pages and the scripts they load, and fails on any mention of the Supabase host. Run it against production too (see LAUNCH.md). If someone still reports a timeout, ask for the exact address in the error: anything ending in `supabase.co` is a gap to close here; anything else is their connection.

`pnpm ux:offline` drives a phone-sized Chrome against the running site (default http://localhost:5173; another with `--base https://...`). It checks that only phone-sized pictures load and stay within budget, that a dropped connection waits and then finishes, and that an opened gift still opens with no signal. It also prints first and repeat visit times on weak mobile data. The service worker checks need a production build (`next start`) and `SUPABASE_SERVICE_ROLE_KEY` to find a published gift; in development they are skipped.

## Deploy to Vercel

The full pre-launch list, including Supabase settings, environment variables, the keep-alive cron and the production smoke test, is in [LAUNCH.md](LAUNCH.md). Short version:

1. Push the repository to GitHub.
2. Import it at vercel.com. Framework is detected as Next.js. Build command `pnpm build`.
3. Add the same environment variables from `.env.local` in the Vercel project settings once Part B exists.
4. The Hobby plan is for non-commercial use. It is fine while payments are switched off.

## Free-tier limits to watch

Check the Supabase dashboard Usage page and the Vercel Usage page. The first limits reached are usually Supabase Storage (1 GB) and egress (5 GB per month). Supabase pauses free projects after seven days without requests; a daily scheduled request from Vercel keeps it awake once deployed.
