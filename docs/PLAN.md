# Body Tea — Implementation Plan

Condensed execution plan derived from [HANDOFF.md](./HANDOFF.md). Use this as a task checklist; refer to HANDOFF for specs and schemas.

---

## Phase 1: Core Loop (MVP)

**Target:** Login → start session → type workouts → see sidebar update → finish → view timeline.

### 1.1 Project scaffold
- [ ] `create-next-app` with TypeScript, Tailwind, App Router, ESLint
- [ ] Init shadcn/ui: `npx shadcn@latest init` (New York style, zinc base, CSS variables, class dark mode)
- [ ] Install shadcn components: `button input textarea scroll-area separator badge collapsible card dialog sheet tooltip skeleton`
- [ ] Set `<html className="dark">` in root layout; override CSS variables in `globals.css` per HANDOFF §4.1
- [ ] Init Storybook: `npx storybook@latest init` (Next.js, TypeScript)
- [ ] Configure `.storybook/preview.ts` — import `globals.css`, dark decorator (HANDOFF §4.2)
- [ ] Create `lib/mocks/workout-data.ts` with mock log/exercise fixtures
- [ ] Add dependencies: `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `caber`, `lucide-react`
- [ ] Create `.env.local.example`
- [ ] Write `README.md` with setup instructions

### 1.2 Supabase setup
- [ ] Create Supabase project
- [ ] Run migration: `workout_logs`, `session_messages`, `exercise_entries`
- [ ] Enable RLS on all tables
- [ ] Enable Realtime on `exercise_entries` and `session_messages`
- [ ] Configure Auth (magic link; Google optional)

### 1.3 Auth
- [ ] `lib/supabase/client.ts` and `lib/supabase/server.ts`
- [ ] Login page with magic link form
- [ ] Auth callback route
- [ ] Middleware to protect `(app)` routes

### 1.4 Layout shell
- [ ] `(app)/layout.tsx` — two-column: sidebar (fixed ~240px) + main (flex-1)
- [ ] Match mockup using shadcn tokens: dark bg, `ScrollArea` for sidebar, `Separator` between sections
- [ ] `Sidebar` component with logo + log list placeholder
- [ ] Use shadcn `Collapsible` for expandable day nodes; `Button variant="ghost"` for sidebar items

### 1.5 Parser (Tier 1 only)
- [ ] `lib/parser/schema.ts` — Zod types for parsed output
- [ ] `lib/parser/regex.ts` — natural language patterns
- [ ] `lib/parser/caber.ts` — wrapper around caber library
- [ ] `lib/parser/index.ts` — try caber first, then regex; return confidence score
- [ ] Unit tests for common inputs:
  - `"3x12 bench 135"`
  - `"3 sets of 12 at 70 lb dumbbell incline press"`
  - `"50 ab crunches"`
  - `"4 mile run"`

### 1.6 Server actions
- [ ] `getOrCreateTodayLog(userId, date)` — one log per user per day
- [ ] `startSession()` — ensure active log exists
- [ ] `sendMessage(rawText)` — parse, insert message + entries, update title
- [ ] `finishSession()` — set status to `completed`
- [ ] `getLogs()` — fetch all logs with exercises for sidebar
- [ ] `getLogByDate(date)` — fetch single day with messages + entries

### 1.7 Day title generation
- [ ] `lib/titles.ts` — simple keyword heuristic for v1
  - Map keywords: bench/press/incline → "Chest", curl → "Arms", squat → "Legs", crunch → "Abs", run/mile → "Cardio"
  - Combine top categories: "Chest day with abs"

### 1.8 Chat session UI
- [ ] `ChatSession.tsx` — `ScrollArea` for message list
- [ ] `SessionInput.tsx` — pinned bottom `Textarea` + shadcn `Button` (Send icon from lucide), auto-focus, Enter to send
- [ ] `MessageBubble.tsx` — user messages + `MessageBubble.stories.tsx`
- [ ] `ParsedConfirmation.tsx` — shadcn `Card` for structured result + `ParsedConfirmation.stories.tsx`
- [ ] `SessionInput.stories.tsx` — empty, filled, loading states
- [ ] Optimistic UI: show user bubble immediately, replace with confirmation on parse
- [ ] `today/page.tsx` — render ChatSession when log is active

### 1.9 Sidebar
- [ ] `LogTreeItem.tsx` — collapsible day node + stories (collapsed, expanded, active)
- [ ] `ExerciseTreeItem.tsx` — exercise name, selected state + stories
- [ ] `Sidebar.stories.tsx` — full sidebar with mock 3-day data from `lib/mocks/workout-data.ts`
- [ ] Realtime subscription for live updates during active session
- [ ] Active session indicator (dot or "Live" badge)
- [ ] Click exercise → scroll main pane to corresponding entry

### 1.10 Timeline view
- [ ] `log/[date]/page.tsx` — completed day view
- [ ] `TimelineView.tsx` — show all messages + parsed entries
- [ ] `LogSection.tsx` + `LogSection.stories.tsx` — one day's content block
- [ ] Read-only when `status = 'completed'`

### 1.11 Session controls
- [ ] "Start workout" button (idle state)
- [ ] "Continue session" if active log exists today
- [ ] "Finish workout" button (active state)

### 1.12 Deploy
- [ ] Push to GitHub
- [ ] Connect Vercel project
- [ ] Set env vars in Vercel dashboard
- [ ] Verify production auth callback URL

### Phase 1 exit criteria
All items in HANDOFF.md Section 14 verification checklist pass.

---

## Phase 2: Parsing Quality

- [ ] `lib/parser/llm.ts` — Groq client with JSON schema output
- [ ] Gemini fallback on Groq 429
- [ ] Wire Tier 2 into `lib/parser/index.ts` when Tier 1 confidence < 0.7
- [ ] Low-confidence UI: inline edit before save
- [ ] `editEntry` server action + edit modal/inline form
- [ ] Seed `exercise_catalog` from wger API
- [ ] `lib/muscles/wger.ts` — fuzzy match exercise name → muscle groups
- [ ] Improve day title generation using wger muscle data

---

## Phase 3: Strava Integration

- [ ] Settings page: Connect / Disconnect Strava
- [ ] `strava_connections` table + token refresh logic
- [ ] OAuth flow: `/api/auth/strava` + callback route
- [ ] Create Strava webhook subscription
- [ ] `/api/webhooks/strava` — handle `activity.create`
- [ ] Map run activities → `exercise_entries` with `source: 'strava'`
- [ ] Show Strava entries in timeline with distinct styling
- [ ] Dedupe logic: match manual "X mile run" with Strava activity same day

---

## Phase 4: Progress & Polish (future)

- [ ] Volume-over-time chart per exercise
- [ ] Volume by muscle group chart
- [ ] PR detection and badges
- [ ] Context-aware parsing ("same weight", "one more set")
- [ ] PWA manifest + offline message queue
- [ ] Mobile bottom-sheet chat layout

---

## Suggested implementation order (Phase 1 detail)

```
Day 1:  1.1 scaffold + 1.2 Supabase + 1.3 auth
Day 2:  1.4 layout + 1.5 parser + parser tests
Day 3:  1.6 server actions + 1.7 titles
Day 4:  1.8 chat session UI
Day 5:  1.9 sidebar + realtime
Day 6:  1.10 timeline + 1.11 session controls
Day 7:  1.12 deploy + verification checklist
```

Adjust pacing as needed. Prioritize the **`sendMessage` → parse → sidebar update** loop above all else — that's the product.
