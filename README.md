# llmnerrds — coming soon

One-page waitlist site for a customizable t-shirt that lets people stack 1–5 Claude Code loading verbs into their own one-of-one print.

**Stack:** Astro 5 + Tailwind v4, Supabase (waitlist storage), Brevo (transactional email), deployed on Vercel. All free tier.

See [SETUP.md](./SETUP.md) for first-time setup, env vars, and deployment.

```bash
npm install
cp .env.example .env   # fill in Supabase + Brevo keys
npm run dev
```

Then drop the hero photo at `public/hero.png` and open http://localhost:4321.
