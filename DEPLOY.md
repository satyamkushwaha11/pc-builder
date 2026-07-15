# Deploying RigForge to Vercel

## The one thing to know first

The app currently uses **SQLite** (`prisma/dev.db`) — perfect for local dev, but **it cannot run on Vercel**. Vercel's serverless functions have an ephemeral, read‑only filesystem, so a `.db` file can't persist or be shared between instances. You need a **hosted Postgres** database. Your data (all 2,324 components) is reloaded into it with one command — nothing is lost.

Recommended: **Neon** (serverless Postgres, generous free tier, pairs perfectly with Vercel). Vercel Postgres and Supabase work too.

---

## Step 1 — Create a Postgres database (Neon)

1. Sign up at <https://neon.tech> → create a project.
2. Copy the two connection strings Neon shows:
   - **Pooled** connection (has `-pooler` in the host) → used by the app at runtime.
   - **Direct** connection (no `-pooler`) → used for migrations/seeding.

## Step 2 — Point Prisma at Postgres

Edit `prisma/schema.prisma` — change the datasource block:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")       // pooled — for the app
  directUrl = env("DIRECT_URL")         // direct — for migrations/seeding
}
```

(That's the only schema change. `Json` fields and everything else work as‑is on Postgres — actually better than on SQLite.)

## Step 3 — Set env vars locally and load the data

In `.env` (local, git‑ignored):

```
DATABASE_URL="postgresql://...-pooler.../rigforge?sslmode=require"
DIRECT_URL="postgresql://.../rigforge?sslmode=require"
NEXT_PUBLIC_SITE_URL="https://your-domain.vercel.app"
AI_PROVIDER="mock"
```

Then create the schema and load all 2,324 components in one go:

```bash
npm run db:setup    # prisma db push + seed + generate-catalog + expand-variants
```

> `db:setup` is idempotent — safe to re-run. It writes straight into whatever `DATABASE_URL` points at, so you can run it locally against the production DB once.

## Step 4 — Push to GitHub

```bash
git add -A
git commit -m "Deploy: switch to Postgres"
git push -u origin master
```

## Step 5 — Import into Vercel

1. <https://vercel.com/new> → import your GitHub repo.
2. Framework preset: **Next.js** (auto‑detected). Build command / output: leave default.
3. Add **Environment Variables** (Project → Settings → Environment Variables):
   | Name | Value |
   |---|---|
   | `DATABASE_URL` | your Neon **pooled** URL |
   | `DIRECT_URL` | your Neon **direct** URL |
   | `NEXT_PUBLIC_SITE_URL` | your live domain (e.g. `https://rigforge.vercel.app`) |
   | `AI_PROVIDER` | `mock` (until you wire a real AI provider) |
   | `NEXT_PUBLIC_AMAZON_TAG` | *(optional)* your Amazon Associates tag |
4. Click **Deploy**.

`prisma generate` runs automatically on install (via the `postinstall` script), so the client is always in sync on Vercel.

## Step 6 — After deploy

- Set `NEXT_PUBLIC_SITE_URL` to your real domain so SEO (canonical, sitemap, OG image) points at the live site.
- **Daily price refresh:** add a [Vercel Cron Job](https://vercel.com/docs/cron-jobs) hitting a small route that runs `refresh-prices`, or run `npm run prices` from a GitHub Action on a schedule.

---

## Common gotchas

- **"Too many connections"** → make sure `DATABASE_URL` is the **pooled** Neon string (serverless opens many short‑lived connections).
- **`prisma: command not found` on build** → already handled by the `postinstall` script; don't remove it.
- **Migrations vs. push** → this project uses `prisma db push` (no migration history). For a team, switch to `prisma migrate deploy` with committed migrations.
- **Keeping local dev on SQLite** → optional. Simplest is to use the same Postgres (or a free Neon dev branch) for local dev too, so local and prod behave identically.
