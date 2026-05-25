# Body Tea — Agent Handoff & Build Plan

**Last updated:** 2026-05-25  
**Status:** Greenfield — no code exists yet  
**Goal:** Hand this document to an implementing agent to scaffold and build v1.

---

## 1. Product Summary

**Body Tea** is a minimalist fitness logging app. Users log workouts in **free-form natural language** (e.g. "3 sets of 12 at 70 lb dumbbell incline press"). The app extracts structured data (exercise, sets, reps, weight) for future progress tracking.

### Core differentiator
No rigid exercise picker forms. Type naturally — during a workout via **in-app chat session mode**, or as a one-off log entry.

### Explicitly out of scope for v1
- SMS / Twilio text logging (replaced by chat session mode)
- WhatsApp integration
- Progress charts / analytics (v2)
- Mobile native app (PWA-friendly web is fine)
- Garmin / Apple Health (Strava only, phase 3)
- Paid services (stay on free tiers)

---

## 2. UI Reference

A mockup exists at:
```
/Users/noey/.cursor/projects/Users-noey-Developer-body-tea/assets/image-f57133c4-a41d-4b0c-a3d6-35b1f548c674.png
```

### Layout (desktop)
```
┌─────────────────┬──────────────────────────────────────────┐
│ Body Tea        │  [Main content area]                     │
│                 │                                          │
│ ▼ Chest day     │  Timeline OR active chat session         │
│   • incline...  │                                          │
│   • ab crunches │                                          │
│   • 4 mile run  │                                          │
│ ▶ Shoulder day  │                                          │
│ ▶ Heavy arms    │                                          │
└─────────────────┴──────────────────────────────────────────┘
```

### Design tokens (from mockup)
- **Theme:** Dark mode — black/very dark gray background, white/light gray text
- **Typography:** Clean modern sans-serif
- **Style:** Minimalist, subtle rounded corners, light-gray selection highlights
- **Sidebar:** Logo top-left, collapsible daily log tree below
- **Main pane:** Full log content OR chat session when active

### Sidebar behavior
- List of **daily logs**, newest first
- Each log is **expandable/collapsible** to show parsed exercises
- Clicking an exercise scrolls/highlights the corresponding block in the main pane
- **Active session** shows a live indicator on today's log
- Day titles are **auto-generated** from parsed content (e.g. "Chest day with abs")

### Main pane modes
1. **Timeline view** (default / completed days) — full log with raw text + structured entries
2. **Chat session view** (active workout) — message thread + pinned input at bottom

---

## 3. Chat Session Mode (v1 centerpiece)

Replaces the originally planned SMS flow. User starts a workout session and types entries throughout their gym visit.

### Lifecycle
```
Idle → Active (start session / first message today) → Completed (finish workout)
```

| State | UX |
|-------|-----|
| **Idle** | Timeline of past days; "Start workout" button |
| **Active** | Chat input pinned at bottom; sidebar updates live |
| **Completed** | Session closes; day appears as normal historical log |

### Start triggers (implement all)
- Explicit **"Start workout"** button
- Auto-start on first message of the day
- **"Continue today's session"** if an active log exists for today

### End trigger
- **"Finish workout"** button marks `workout_logs.status = 'completed'`

### Message flow
```
User: "3x12 incline dumbbell press 70lb"
  → Show user bubble immediately (optimistic)
  → Parse async (regex → LLM fallback)
  → Insert session_message + exercise_entry in Supabase
  → Show parsed confirmation bubble below user message
  → Update sidebar exercise list + recompute day title
```

### Chat bubble types
1. **User message** — raw text
2. **Parsed confirmation** — compact card: `Incline Dumbbell Press · 3×12 @ 70 lb` (tap to edit)
3. **System message** — "Session started", "Workout saved" (optional)

### Parsing confidence
- High confidence → auto-log, show confirmation bubble
- Low confidence → show "Did you mean...?" with inline edit before saving

### v2 deferrals (do NOT build yet)
- Context-aware parsing ("same weight", "one more set")
- Voice input, rest timer, exercise suggestions

---

## 4. Tech Stack (confirmed)

| Layer | Choice | Notes |
|-------|--------|-------|
| **Framework** | Next.js 15 (App Router) | TypeScript |
| **Hosting** | Vercel (Hobby/free) | Personal project; 10s default fn timeout |
| **Database** | Supabase Postgres | 500MB free tier |
| **Auth** | Supabase Auth | Email magic link or Google OAuth |
| **Realtime** | Supabase Realtime | Live sidebar updates during session |
| **UI components** | shadcn/ui | Copy-paste Radix primitives; dark theme default |
| **Component docs** | Storybook | Develop and review UI in isolation |
| **Styling** | Tailwind CSS + shadcn tokens | Match dark mockup via CSS variables |
| **Parsing (Tier 1)** | `caber` npm + custom regex | Free, instant, no API |
| **Parsing (Tier 2)** | Groq API (primary) or Gemini Flash (fallback) | Free tier, no credit card |
| **Exercise DB** | wger.de API | Free, no key; cache locally |
| **Strava** | OAuth + webhooks | Phase 3 only |

### Environment variables needed
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server-only, for webhooks/admin

# Parsing (server-side only — never expose to client)
GROQ_API_KEY=
GEMINI_API_KEY=                   # optional fallback

# Strava (phase 3)
STRAVA_CLIENT_ID=
STRAVA_CLIENT_SECRET=
STRAVA_WEBHOOK_VERIFY_TOKEN=
```

---

## 4.1 UI Components — shadcn/ui (confirmed)

Use **shadcn/ui** for all shared UI primitives. Do not hand-roll buttons, inputs, dialogs, etc. Custom layout components (`Sidebar`, `ChatSession`, etc.) compose shadcn primitives from `components/ui/`.

### Setup (Phase 1.1)
```bash
npx shadcn@latest init
```
Recommended init options:
- **Style:** New York
- **Base color:** Zinc (closest to mockup's neutral dark grays)
- **CSS variables:** Yes
- **Dark mode:** Class-based (`dark` on `<html>`)

Set **`dark` as the default theme** — this app is dark-mode only for v1 (no light mode toggle needed).

Install `next-themes` only if you want a toggle later; for v1, hardcode `<html className="dark">` in root layout.

### Components to install in Phase 1
```bash
npx shadcn@latest add button input textarea scroll-area separator badge collapsible card dialog sheet tooltip skeleton
```

| Component | Used for |
|-----------|----------|
| `Button` | Start workout, Finish workout, Send, Edit |
| `Input` / `Textarea` | Session chat input, login email field |
| `ScrollArea` | Sidebar log list, chat message thread |
| `Collapsible` | Expandable sidebar day nodes |
| `Card` | Parsed confirmation bubbles, timeline log sections |
| `Badge` | Active session "Live" indicator |
| `Separator` | Dividers between timeline sections |
| `Dialog` | Edit parsed entry modal (Phase 2) |
| `Sheet` | Mobile sidebar drawer (optional, Phase 1 if responsive) |
| `Tooltip` | Sidebar exercise name truncation |
| `Skeleton` | Loading states while parsing |

Add more components via `npx shadcn@latest add <name>` as needed — do not copy Radix/shadcn source manually.

### Theming to match mockup

Override shadcn CSS variables in `app/globals.css` to match the mockup's near-black aesthetic:

```css
.dark {
  --background: 0 0% 4%;           /* near-black main bg */
  --foreground: 0 0% 95%;          /* white/light gray text */
  --card: 0 0% 8%;                 /* dark gray containers */
  --card-foreground: 0 0% 95%;
  --muted: 0 0% 12%;               /* subtle highlights / selection bg */
  --muted-foreground: 0 0% 60%;
  --border: 0 0% 14%;
  --input: 0 0% 14%;
  --primary: 0 0% 95%;             /* minimal — mostly monochrome UI */
  --primary-foreground: 0 0% 4%;
  --radius: 0.5rem;                /* subtle rounded corners */
}
```

Design rules when composing components:
- **Minimal color** — monochrome UI; no bright accent colors in v1
- **Selection state** — use `bg-muted` rounded highlight (matches mockup's gray selection on sidebar items)
- **Typography** — shadcn default (Inter/system sans) is fine
- **Icons** — use `lucide-react` (included with shadcn): `ChevronRight`, `ChevronDown`, `Folder`, `Circle`, `Send`

### Component conventions
- All shadcn primitives live in `components/ui/` (generated by CLI — do not edit heavily; extend via wrapper components)
- Feature components live in `components/sidebar/`, `components/session/`, etc.
- Use `cn()` from `lib/utils.ts` for conditional classes
- Prefer shadcn `Button variant="ghost"` for sidebar items; `variant="default"` for primary actions (Start/Finish workout)

---

## 4.2 Component Development — Storybook (confirmed)

Use **Storybook** to develop, preview, and document UI components in isolation — especially shadcn compositions and feature components (`Sidebar`, `ChatSession`, etc.). Storybook is for **UI only**; do not wire Supabase or server actions in stories — use mock props.

### Setup (Phase 1.1, after shadcn init)
```bash
npx storybook@latest init
```
Recommended options when prompted:
- **Framework:** Next.js (App Router)
- **TypeScript:** Yes
- **Install dependencies:** Yes

Add scripts to `package.json` (Storybook init usually does this):
```json
{
  "scripts": {
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build"
  }
}
```

Run locally:
```bash
npm run storybook   # http://localhost:6006
```

### Storybook + shadcn + Tailwind configuration

Ensure `.storybook/preview.ts` imports global styles and forces dark mode:

```typescript
// .storybook/preview.ts
import type { Preview } from '@storybook/react';
import '../app/globals.css';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    backgrounds: { disable: true }, // use app CSS vars instead
  },
  decorators: [
    (Story) => (
      <div className="dark min-h-screen bg-background text-foreground p-4">
        <Story />
      </div>
    ),
  ],
};

export default preview;
```

If Tailwind classes don't apply in Storybook, verify `.storybook/main.ts` includes the app's PostCSS/Tailwind config (Storybook's Next.js framework usually handles this — if not, add `@storybook/addon-styling-webpack` or point `webpackFinal` at the project's `postcss.config.mjs`).

### Story file conventions

| Rule | Detail |
|------|--------|
| **Location** | Colocate: `ComponentName.stories.tsx` next to `ComponentName.tsx` |
| **Naming** | Title format: `Sidebar/LogTreeItem`, `Session/MessageBubble` |
| **Data** | Use inline mock props — no Supabase, no fetch, no server actions |
| **Required** | Every feature component in `components/sidebar/`, `components/session/`, `components/timeline/` ships with at least one story |
| **shadcn/ui** | Stories optional for raw `components/ui/*` primitives; focus stories on compositions |

Example story:
```typescript
// components/session/ParsedConfirmation.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { ParsedConfirmation } from './ParsedConfirmation';

const meta: Meta<typeof ParsedConfirmation> = {
  title: 'Session/ParsedConfirmation',
  component: ParsedConfirmation,
};
export default meta;

type Story = StoryObj<typeof ParsedConfirmation>;

export const Default: Story = {
  args: {
    exercise: 'Dumbbell Incline Press',
    sets: [{ reps: 12, weight: 70, unit: 'lb' }],
    setCount: 3,
  },
};

export const Cardio: Story = {
  args: {
    exercise: 'Run',
    sets: [{ distance: 4, distanceUnit: 'miles' }],
  },
};
```

### Stories to create in Phase 1

Build these alongside their components (not after):

| Story | Component | Variants to include |
|-------|-----------|---------------------|
| `Session/MessageBubble` | User + system messages | default, long text |
| `Session/ParsedConfirmation` | Parsed result card | strength, cardio, low confidence |
| `Session/SessionInput` | Chat input bar | empty, with text, disabled/loading |
| `Sidebar/LogTreeItem` | Day node | collapsed, expanded, active/live |
| `Sidebar/ExerciseTreeItem` | Exercise row | default, selected |
| `Sidebar/Sidebar` | Full sidebar | mock 3-day log list, one active |
| `Timeline/LogSection` | Completed day block | with messages + entries |

Optional Phase 1:
- `Session/ChatSession` — composed thread with mock messages (good for layout review)

### Mock data helper

Create `lib/mocks/workout-data.ts` with reusable fixtures for stories:

```typescript
export const mockWorkoutLog = {
  id: '...',
  date: '2025-10-10',
  title: 'Chest day with abs',
  status: 'active' as const,
  exercises: [
    { name: 'Dumbbell Incline Press', sets: [{ reps: 12, weight: 70, unit: 'lb' }] },
    { name: 'Ab Crunch', sets: [{ reps: 50 }] },
    { name: 'Run', sets: [{ distance: 4, distanceUnit: 'miles' }] },
  ],
};
```

Import mock data in stories — keeps stories DRY and matches mockup content from the design reference.

### What NOT to do in Storybook
- No Supabase client or Realtime subscriptions
- No server actions or API routes
- No auth gates — pass mock user state via props if needed
- No env vars required to run Storybook

### Deployment (optional, post Phase 1)
Storybook static build can be hosted free on **Chromatic** (free tier for open source / limited snapshots) or **GitHub Pages** via `build-storybook` output. Not required for v1 — local `npm run storybook` is sufficient.

---

## 5. Data Model

### Tables

```sql
-- Users handled by Supabase Auth (auth.users)

CREATE TABLE workout_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date          DATE NOT NULL,                          -- calendar day
  title         TEXT,                                   -- auto-generated, e.g. "Chest day with abs"
  status        TEXT NOT NULL DEFAULT 'active'          -- 'active' | 'completed'
                CHECK (status IN ('active', 'completed')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, date)                                -- one log per user per day
);

CREATE TABLE session_messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_log_id  UUID NOT NULL REFERENCES workout_logs(id) ON DELETE CASCADE,
  role            TEXT NOT NULL CHECK (role IN ('user', 'system')),
  raw_text        TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE exercise_entries (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_log_id    UUID NOT NULL REFERENCES workout_logs(id) ON DELETE CASCADE,
  session_message_id UUID REFERENCES session_messages(id) ON DELETE SET NULL,
  name              TEXT NOT NULL,                      -- e.g. "dumbbell incline press"
  muscle_groups     TEXT[],                             -- e.g. ['chest', 'shoulders']
  sets              JSONB NOT NULL DEFAULT '[]',          -- [{ reps, weight, unit, rpe? }]
  source            TEXT NOT NULL DEFAULT 'chat'        -- 'chat' | 'strava' | 'manual'
                  CHECK (source IN ('chat', 'strava', 'manual')),
  parse_confidence  REAL,                               -- 0.0–1.0
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Strava integration (phase 3)
CREATE TABLE strava_connections (
  user_id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  athlete_id      BIGINT NOT NULL,
  access_token    TEXT NOT NULL,
  refresh_token   TEXT NOT NULL,
  expires_at      TIMESTAMPTZ NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE strava_activities (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workout_log_id  UUID REFERENCES workout_logs(id) ON DELETE SET NULL,
  strava_id       BIGINT NOT NULL UNIQUE,
  name            TEXT,
  type            TEXT,                                 -- 'Run', 'Ride', etc.
  distance_m      REAL,
  duration_s      INTEGER,
  raw_payload     JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Cached wger exercise list for muscle mapping (seed once)
CREATE TABLE exercise_catalog (
  id              INTEGER PRIMARY KEY,                    -- wger ID
  name            TEXT NOT NULL,
  muscles         INTEGER[],                            -- wger muscle IDs
  muscles_secondary INTEGER[],
  category        INTEGER,
  fetched_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### RLS policies (required)
Every table with `user_id` must have:
```sql
-- Example for workout_logs
ALTER TABLE workout_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own logs"
  ON workout_logs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```
Apply equivalent policies to all user-scoped tables.

### Set JSON schema
```typescript
interface Set {
  reps?: number;
  weight?: number;
  unit?: 'lb' | 'kg';
  distance?: number;       // for cardio
  distanceUnit?: 'miles' | 'km' | 'm';
  duration?: number;       // seconds
  rpe?: number;            // 1–10, optional
}
```

---

## 6. Parsing Pipeline

Implement as a server-side module: `lib/parser/index.ts`

### Tier 1 — Rule-based (always try first)
Use [`caber`](https://github.com/wraithgar/caber) for shorthand:
```
Squat 135x5, 200x3, 225x4
Bench Press 100x9x4
Cycling 1:30:00 15 miles
```

Add custom regex for natural language:
```typescript
// Patterns to support in v1:
// "3 sets of 12 at 70 lb dumbbell incline press"
// "3x12 @ 70 incline press"
// "4 mile run"
// "50 ab crunches"
// "bench 135 for 5"
```

Return `{ exercises, confidence: 'high' | 'low' }`.

### Tier 2 — LLM fallback (free APIs, server-side only)
Call only when Tier 1 confidence is low.

**Groq** (primary — 14,400 req/day, no credit card):
```
POST https://api.groq.com/openai/v1/chat/completions
model: llama-3.3-70b-versatile
response_format: { type: "json_schema", json_schema: { ... } }
```

**Gemini Flash** (fallback on 429):
```
model: gemini-2.5-flash
response_mime_type: "application/json"
response_schema: <Zod schema as JSON Schema>
```

### Zod output schema
```typescript
const ParsedWorkoutSchema = z.object({
  exercises: z.array(z.object({
    name: z.string(),
    sets: z.array(z.object({
      reps: z.number().optional(),
      weight: z.number().optional(),
      unit: z.enum(['lb', 'kg']).optional(),
      distance: z.number().optional(),
      distanceUnit: z.enum(['miles', 'km', 'm']).optional(),
      duration: z.number().optional(),  // seconds
    })),
  })),
  confidence: z.number().min(0).max(1),
});
```

**Always store `raw_text` in `session_messages` regardless of parse success.**

### Day title generation
After each new exercise entry, recompute title:
```typescript
// Heuristic (v1):
// 1. Map exercise names → muscle groups via wger catalog (fuzzy match)
// 2. Count muscle group frequency across today's entries
// 3. Top 1–2 groups → title: "Chest day", "Chest day with abs", "Shoulder day"
// 4. Store in workout_logs.title
```

---

## 7. API Routes / Server Actions

| Route / Action | Method | Purpose |
|----------------|--------|---------|
| `app/actions/session.ts` → `startSession()` | Server Action | Create or resume today's active log |
| `app/actions/session.ts` → `sendMessage(text)` | Server Action | Parse + insert message + entries |
| `app/actions/session.ts` → `finishSession()` | Server Action | Mark log completed |
| `app/actions/session.ts` → `editEntry(id, data)` | Server Action | User correction of parsed entry |
| `app/api/webhooks/strava/route.ts` | POST | Strava activity webhook (phase 3) |
| `app/api/auth/strava/callback/route.ts` | GET | Strava OAuth callback (phase 3) |

### `sendMessage` pseudocode
```typescript
async function sendMessage(rawText: string) {
  const user = await getUser();
  const log = await getOrCreateTodayLog(user.id);       // status: active

  const message = await insertSessionMessage(log.id, rawText);

  const parsed = await parseWorkoutText(rawText);       // tier 1 → tier 2

  if (parsed.confidence >= 0.7) {
    for (const ex of parsed.exercises) {
      const muscles = await mapMuscles(ex.name);        // wger fuzzy match
      await insertExerciseEntry({ ...ex, muscles, messageId: message.id });
    }
  }

  await recomputeDayTitle(log.id);
  return { message, parsed };
}
```

---

## 8. Frontend Component Tree

```
app/
├── layout.tsx                    # Dark theme, sidebar shell
├── page.tsx                      # Redirect to /today or /log/[date]
├── (auth)/
│   ├── login/page.tsx
│   └── callback/route.ts         # Supabase auth callback
├── (app)/
│   ├── layout.tsx                # Authenticated shell: sidebar + main
│   ├── today/page.tsx            # Active session or start prompt
│   └── log/[date]/page.tsx       # Historical log timeline view
└── api/...

components/
├── sidebar/
│   ├── Sidebar.tsx               # Logo + log list
│   ├── LogTreeItem.tsx           # Expandable day node
│   └── ExerciseTreeItem.tsx      # Individual exercise, selected state
├── session/
│   ├── ChatSession.tsx           # Message list + input
│   ├── MessageBubble.tsx         # User / system messages
│   ├── ParsedConfirmation.tsx    # Parsed card with edit
│   └── SessionInput.tsx          # Pinned bottom input, auto-focus
├── timeline/
│   ├── TimelineView.tsx          # Completed day full log
│   └── LogSection.tsx            # One day's content block
└── ui/                           # shadcn/ui primitives (dark theme)
```

### Realtime subscription (sidebar live updates)
```typescript
// In Sidebar or session page:
supabase
  .channel(`log:${logId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'exercise_entries',
    filter: `workout_log_id=eq.${logId}`,
  }, (payload) => {
    // Append to sidebar exercise list
  })
  .subscribe();
```

### Scroll sync (sidebar ↔ main pane)
- Click sidebar exercise → `scrollIntoView` on corresponding message/entry in main pane
- Optional v2: Intersection Observer for reverse sync while scrolling timeline

---

## 9. Build Phases

### Phase 1 — Foundation (do this first)
**Goal:** User can start a session, type messages, see parsed entries in sidebar.

- [ ] Init Next.js 15 + TypeScript + Tailwind + ESLint
- [ ] Init shadcn/ui (dark theme, zinc base); install Phase 1 components (see §4.1)
- [ ] Init Storybook for Next.js; configure dark theme preview (see §4.2)
- [ ] Create `lib/mocks/workout-data.ts` for story fixtures
- [ ] Init Supabase project; run migrations for all tables + RLS
- [ ] Supabase Auth (magic link minimum)
- [ ] Dark theme layout matching mockup (sidebar + main pane shell)
- [ ] `lib/parser/` — caber + regex (Tier 1 only is fine to start)
- [ ] Server Actions: `startSession`, `sendMessage`, `finishSession`
- [ ] `ChatSession` component with optimistic UI + Storybook story
- [ ] `Sidebar` with expandable log tree, live updates via Realtime + Storybook story
- [ ] Day title auto-generation (simple heuristic, no wger required yet)
- [ ] `TimelineView` for completed days
- [ ] Deploy to Vercel; connect env vars

**Phase 1 done when:** A user can log in, start a workout, type "3x12 bench 135", see it parsed in sidebar, finish session, and view it in timeline.

### Phase 2 — Parsing quality + edit
- [ ] Groq LLM fallback (Tier 2)
- [ ] Gemini fallback on 429
- [ ] `ParsedConfirmation` tap-to-edit flow
- [ ] Low-confidence "Did you mean?" UI
- [ ] wger catalog seed + muscle group mapping for titles

### Phase 3 — Strava
- [ ] Strava OAuth connect/disconnect in settings
- [ ] Webhook subscription + `/api/webhooks/strava`
- [ ] Map Strava runs → `exercise_entries` with `source: 'strava'`
- [ ] Dedupe: don't double-count if user also typed "4 mile run" manually

### Phase 4 — Progress (future)
- [ ] Charts: volume over time per exercise
- [ ] Charts: volume by muscle group
- [ ] PR detection
- [ ] Context-aware parsing ("same weight", "one more set")

---

## 10. Suggested File Structure

```
body-tea/
├── app/
│   ├── (auth)/
│   ├── (app)/
│   ├── actions/
│   │   └── session.ts
│   └── api/
├── components/
│   ├── ui/                       # shadcn primitives
│   ├── sidebar/
│   │   ├── Sidebar.tsx
│   │   ├── Sidebar.stories.tsx
│   │   └── ...
│   ├── session/
│   └── timeline/
├── .storybook/
│   ├── main.ts
│   └── preview.ts                # imports globals.css, dark decorator
├── lib/
│   ├── mocks/
│   │   └── workout-data.ts       # shared fixtures for Storybook stories
│   ├── parser/
│   │   ├── index.ts          # orchestrator: tier 1 → tier 2
│   │   ├── regex.ts
│   │   ├── caber.ts
│   │   ├── llm.ts            # Groq + Gemini
│   │   └── schema.ts         # Zod schemas
│   ├── supabase/
│   │   ├── client.ts         # browser client
│   │   └── server.ts         # server client
│   ├── muscles/
│   │   └── wger.ts           # fuzzy match + cache
│   └── titles.ts             # day title generation
├── supabase/
│   └── migrations/
│       └── 001_initial.sql
├── docs/
│   └── HANDOFF.md            # this file
├── .env.local.example
├── package.json
└── README.md
```

---

## 11. Free Tier Limits & Mitigations

| Service | Limit | Mitigation |
|---------|-------|------------|
| Vercel Hobby | 10s fn timeout, personal use only | Parsing is fast; no heavy jobs in v1 |
| Supabase free | 500MB DB, pauses after ~1 week inactive | Fine for personal use; wakes on request |
| Groq free | ~14,400 req/day | Tier 1 regex handles most gym shorthand |
| Gemini free | ~1M tokens/day | Fallback only |
| wger | Unlimited reads | Cache catalog in DB, refresh weekly |
| Strava API | Rate limits | Webhooks, not polling |

**Cost target: $0/month** for personal/side-project usage.

---

## 12. Key Decisions Already Made (do not re-litigate)

| Decision | Choice | Rationale |
|----------|--------|-----------|
| SMS logging | ❌ Rejected | Costs money; chat session is better UX |
| Chat session | ✅ v1 centerpiece | Native in-app, free, same "type as you go" flow |
| Stack | Supabase + Vercel | User confirmed |
| UI library | shadcn/ui | User confirmed; dark theme, composes all primitives |
| Component dev | Storybook | User confirmed; colocated stories, mock data only |
| Parsing | Hybrid regex + free LLM | $0, handles both shorthand and natural language |
| Mobile | Responsive web / PWA | No native app in v1 |
| One log per day | ✅ | Multiple messages append to same day log |
| Auth | Supabase Auth | Included, free tier sufficient |

---

## 13. Open Questions for Implementing Agent

Resolve these at start of Phase 1 if not specified by user:

1. **Auth method:** Magic link only, or also Google OAuth? (Recommend: both if easy)
2. **Timezone for "today":** Use user's local timezone (store `date` as local date, not UTC midnight)
3. **Monorepo vs single app:** Single Next.js app is fine

---

## 14. Verification Checklist

Before marking Phase 1 complete, verify:

```bash
# Local dev
npm run dev          # App starts
npm run storybook    # Storybook at localhost:6006, dark theme, components render
npm run build        # No build errors
npm run lint         # Clean

# Manual tests
# 1. Sign up / log in
# 2. Click "Start workout"
# 3. Type: "3x12 bench press 135"
# 4. See parsed entry in sidebar within 2s
# 5. Type: "50 ab crunches"
# 6. Sidebar title updates (e.g. "Chest day with abs" or similar)
# 7. Click "Finish workout"
# 8. Session closes; timeline shows full log
# 9. Sidebar shows completed day, expandable exercises
# 10. Refresh page — data persists
```

---

## 15. Reference Links

- Mockup: `/Users/noey/.cursor/projects/Users-noey-Developer-body-tea/assets/image-f57133c4-a41d-4b0c-a3d6-35b1f548c674.png`
- caber parser: https://github.com/wraithgar/caber
- Groq free API: https://console.groq.com
- Gemini free API: https://aistudio.google.com
- wger exercise API: https://wger.de/api/v2/exercise/
- Supabase docs: https://supabase.com/docs
- Strava API: https://developers.strava.com/docs/getting-started/
- Next.js App Router: https://nextjs.org/docs/app
- shadcn/ui: https://ui.shadcn.com/docs
- Storybook for Next.js: https://storybook.js.org/docs/get-started/frameworks/nextjs

---

## 16. Agent Start Command

To begin implementation, the next agent should:

1. Read this document fully
2. View the mockup image for visual reference
3. Execute **Phase 1** tasks in order (Section 9)
4. Create `.env.local.example` with all required vars
5. Write a minimal `README.md` with setup steps (Supabase project creation, env vars, `npm run dev`, `npm run storybook`)
6. Do NOT implement Phase 2+ until Phase 1 verification checklist passes
7. Ship a Storybook story alongside every new feature component (§4.2)
