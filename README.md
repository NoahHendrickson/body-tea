# Body Tea

Minimalist fitness logging app. Type workouts in natural language during an in-app chat session; the app extracts sets, reps, and weight automatically.

## Stack

- **Next.js 15** (App Router) on **Vercel**
- **Supabase** (Postgres, Auth, Realtime)
- **UI:** shadcn/ui + Tailwind (dark theme) + Storybook
- **Parsing (Phase 1):** caber + regex (Tier 1 only)

## Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project (free tier)

## Setup

### 1. Clone and install

```bash
npm install
```

### 2. Supabase project

1. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard)
2. Run the migration in **SQL Editor** (or via Supabase CLI):

   ```
   supabase/migrations/001_initial.sql
   ```

3. Enable **Email** auth under Authentication → Providers (magic link)
4. Add redirect URL: `http://localhost:3000/callback` (and your production URL after deploy)

### 3. Environment variables

```bash
cp .env.local.example .env.local
```

Fill in:

| Variable | Where to find it |
|----------|------------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API (server only) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` locally |

### 4. Run locally

```bash
npm run dev          # http://localhost:3000
npm run storybook    # http://localhost:6006
npm run test         # parser unit tests
npm run build        # production build
npm run lint         # ESLint
```

## Deploy to Vercel

1. Push to GitHub and import the repo in [Vercel](https://vercel.com)
2. Add the same env vars in the Vercel dashboard
3. Set `NEXT_PUBLIC_SITE_URL` to your production URL
4. Add `https://your-domain.com/callback` to Supabase Auth redirect URLs

## Phase 1 verification

See [docs/HANDOFF.md](./docs/HANDOFF.md) §14 for the full checklist. Core loop:

1. Sign in via magic link
2. Start workout (or type first message)
3. Log `3x12 bench press 135` — sidebar updates within ~2s
4. Log `50 ab crunches` — day title updates
5. Finish workout — timeline shows full log
6. Refresh — data persists

## Docs

| File | Purpose |
|------|---------|
| [docs/HANDOFF.md](./docs/HANDOFF.md) | Product spec, data model, architecture |
| [docs/PLAN.md](./docs/PLAN.md) | Phased task checklist |

## UI mockup

Reference: `.cursor/projects/Users-noey-Developer-body-tea/assets/image-f57133c4-a41d-4b0c-a3d6-35b1f548c674.png`
