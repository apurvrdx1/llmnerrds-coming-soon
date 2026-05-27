# Setup — llmnerrds coming soon

One-page Astro site that captures waitlist emails into Supabase and sends a confirmation through Brevo, deployed on Vercel. Free tier across the board.

## 0. Drop in the hero image

Save the t-shirt photo as `public/hero.png`. The page references that exact path. Recommended size: ~2000 × 1050, optimized PNG or JPG under ~400 KB.

## 1. Install + run locally

```bash
npm install
cp .env.example .env
# fill in .env (see step 2 + 3 below)
npm run dev
```

Open http://localhost:4321.

## 2. Supabase (free)

1. Create a project at https://supabase.com (Free tier).
2. Open **SQL Editor** → paste the contents of `supabase/schema.sql` → run.
3. **Settings → API** copy:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose to the browser)

The table has Row Level Security on with zero policies, so it is only writable via the service role used by the API route. Up to ~500K rows fit in the 500 MB free DB.

## 3. Brevo (free transactional email)

1. Sign up at https://www.brevo.com (free plan = 300 emails/day).
2. **SMTP & API → API Keys** create a new key → `BREVO_API_KEY`.
3. **Senders, Domains & Dedicated IPs → Senders** add and verify a sender email → `BREVO_SENDER_EMAIL`.
   - For best deliverability later, also verify your domain DNS (SPF + DKIM) in **Domains**.

## 4. Vercel (free hosting)

1. Push the repo to GitHub.
2. https://vercel.com → **New Project** → import the repo. Astro is auto-detected.
3. In **Settings → Environment Variables** add all five vars from `.env.example` for the **Production** environment (and Preview if you want PR deploys to work too).
4. Deploy. Vercel gives you `*.vercel.app` for free. Custom domain is a one-click add later.

## 5. Smoke-test the live site

- Submit your own email at the deployed URL.
- Confirm a row appears in Supabase `public.waitlist`.
- Confirm the confirmation email arrives in your inbox.
- Submit the same email again → UI should say "already on the list."

## When you're ready to send discount codes (post-launch)

1. Export emails from Supabase (`select email from waitlist order by created_at asc limit 50`).
2. Either:
   - Use Brevo **Campaigns** to send the discount-code blast, or
   - Loop through and call the Brevo transactional API with a code-bearing template.

Free Brevo gives you 300/day. 50 first-batch emails fit comfortably.

## File map

```
src/
  pages/
    index.astro          ← the landing page
    api/subscribe.ts     ← POST handler (Supabase insert + Brevo send)
  lib/
    supabase.ts          ← server-side Supabase client (lazy)
    brevo.ts             ← Brevo transactional send + email template
  styles/global.css      ← Tailwind v4 + OKLCH design tokens
supabase/schema.sql      ← waitlist table + RLS
public/hero.png          ← drop your photo here
.env.example             ← required env vars
astro.config.mjs         ← Astro + Vercel adapter + Tailwind v4 vite plugin
```
