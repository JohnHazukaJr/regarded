# Regarded

References you only ask for once.

Every job application asks for references, and every time applicants have to track down old managers and hope they still remember them. With Regarded, you request a reference when you leave a job, while the work is fresh. The referee writes it through a private link, no account needed, and it's saved to your profile, dated and verified. Future employers read every reference from one link.

**Try it:** open the app and choose **Try the demo**. You get a private sandbox with sample references and can run the whole loop yourself: request a reference, open the referee's link, write it, and watch it appear verified on the public profile.

## What's in it

| Page                | Who it's for | What it does                                                                                                       |
| ------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------ |
| `/`                 | Everyone     | Landing page with a one-click demo. Shows the dashboard when you're signed in.                                     |
| `/`, signed in      | Applicant    | Overview: profile link, verified and waiting counts, profile views, profile strength and the next step.            |
| `/references`       | Applicant    | All requests and references. Copy a request's private link, resend the email (once a day), cancel or remove.       |
| `/settings`         | Applicant    | Profile details and link, email and password, sign out, delete account.                                            |
| `/r/:token`         | Referee      | Write the reference. No account. The link works once.                                                              |
| `/p/:username`      | Employer     | Public profile: verified references, each showing the writer's email domain and the date. Prints cleanly as a PDF. |
| `/login`, `/signup` | Everyone     | Accounts, email confirmation and password reset.                                                                   |

### How verification works

- A reference only becomes verified through `submit_reference()`, which needs the request's private token.
- The token goes to the referee by email. The owner can also copy it to send it another way, so the database refuses the ways an owner could vouch for themselves:
  - requesting from their own email address
  - submitting through their own link while signed in
- The referee's name comes from the request and can't be changed when submitting. The owner can't edit what the referee wrote.
- Public pages show the domain the link was sent to (for example `@brightline.com`) so a reader can check it matches the employer. Full email addresses are never shown.

## Stack

React 19, TypeScript, Vite, React Router and TanStack Query on the front end. Supabase provides Postgres with row-level security, auth and an Edge Function. Resend sends the request emails, and the app is hosted on Vercel.

```
src/
  api/          Supabase calls and user-facing error messages
  auth/         Session context, demo flag, route guard
  components/   Layout, dialogs, reference rows, loading/error states
  hooks/        Queries and form helpers
  lib/          Formatting, validation, profile strength
  pages/        One file per route
supabase/
  migrations/   Schema, policies and database functions
  functions/    send-request: emails the referee their link
  seed.sql      Optional data for a shared showcase account
```

## Run it locally

Requires Node 20+.

```
npm install
cp .env.example .env.local   # fill in your Supabase URL and anon key
npm run dev
```

| Command             | What it does                       |
| ------------------- | ---------------------------------- |
| `npm run dev`       | Start the dev server               |
| `npm run build`     | Typecheck and build to `dist/`     |
| `npm run preview`   | Serve the production build locally |
| `npm test`          | Unit and component tests (Vitest)  |
| `npm run typecheck` | TypeScript only                    |
| `npm run lint`      | ESLint                             |
| `npm run format`    | Prettier                           |

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests and a build on every push and pull request.

## Set up Supabase

1. **Database.** Run the files in `supabase/migrations/` in order. Use the SQL editor, or `npx supabase db push` if the project is linked.
2. **Auth → URL configuration.** Set the Site URL to your deployed address, and add these redirect URLs: `https://<your-app>/`, `https://<your-app>/reset-password` and `https://<your-app>/settings`. Add the `http://localhost:5173` versions for local development.
3. **Auth → Sign In / Providers.** Turn on **Allow anonymous sign-ins**; the demo depends on it. Turning on CAPTCHA is recommended once the app is public.
4. **Auth emails.** Supabase's built-in email only reaches project members and is rate-limited. For real users, set up custom SMTP (Resend provides SMTP credentials).
5. **Request emails.** Deploy the function and give it its secrets:
   ```
   npx supabase functions deploy send-request
   npx supabase secrets set RESEND_API_KEY=re_... EMAIL_FROM="Regarded <requests@your-domain.com>" APP_URL=https://your-app.vercel.app
   ```
   Resend only delivers to other people's addresses once you've verified a sending domain. Until then, requests are still saved and the owner can copy the link instead.
6. **Demo cleanup.** If the `pg_cron` extension is enabled, the migration schedules a nightly cleanup of demo sandboxes older than three days. Otherwise, run `select public.purge_demo_users();` now and then.

## Deploy (GitHub Pages)

Every push to `main` builds the app and publishes it to `https://<user>.github.io/<repo>/` through `.github/workflows/deploy-pages.yml`.

One-time setup: on GitHub, open the repository's **Settings → Pages** and set **Source** to **GitHub Actions**. Then add the Pages address in Supabase → Authentication → URL Configuration, as the Site URL and as a redirect URL.

How it works on Pages:

- the build sets Vite's `base` to `/<repo>/`, and every link goes through `src/lib/urls.ts`, so the app works from that folder;
- `404.html` is a copy of `index.html`, so direct links like `/p/name` and `/r/token` still load the app;
- the Supabase URL and publishable key are in the workflow. Both are public by design: they ship inside the site's JavaScript, and row-level security protects the data.

### Or deploy to Vercel

Import the repository and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables. `vercel.json` handles the rest:

- it rewrites every route to `index.html`, so links like `/p/name` and `/r/token` work when opened directly;
- it sets security headers: CSP, `Referrer-Policy: no-referrer` (so request tokens in URLs aren't leaked), `nosniff` and `frame-ancestors 'none'`.
