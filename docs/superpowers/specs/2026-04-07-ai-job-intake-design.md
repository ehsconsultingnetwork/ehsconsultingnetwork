# AI Job Intake — Design Spec

**Date:** 2026-04-07  
**Status:** Approved  
**Goal:** Reduce time-to-post for clients by replacing the manual "Post a Job" form with a side-by-side AI chat + live form preview. The AI interviews the client conversationally, extracts structured fields in real-time, and pre-fills the form. The client reviews and submits.

---

## Background

The existing Angular/Express platform has a 3-step job creation modal that clients find time-consuming and difficult. The new Next.js platform already has a simplified 2-step `JobForm`, but it's still a blank form. This feature adds an AI layer that fills the form for the client through natural conversation, using a chat-intake service already proven in the old backend.

---

## Layout

**Desktop (≥ md breakpoint):** Side-by-side split. Chat panel on the left (~45%), form panel on the right (~55%). Both are visible simultaneously.

**Mobile (< md):** Stacked vertically. Chat on top, form below. When `isComplete`, chat collapses to a single summary line with a toggle to re-expand.

---

## User Flow

1. Client navigates to `/dashboard/jobs/new`
2. Page loads — AI immediately sends a greeting: *"Hi! I'm here to help you post a job. What kind of EHS work do you need?"*
3. Client responds conversationally. After each message:
   - AI extracts any relevant fields and calls `update_job_fields`
   - AI asks a follow-up question via `ask_followup` (with optional quick-select chips)
   - Form fields on the right animate in (brief highlight flash) as they get populated
4. When the AI has enough info (`isComplete: true`):
   - A banner appears in the chat: *"Form is ready — review and post when you're set."*
   - The form's border highlights in aqua
   - The "Post Job" button activates
5. Client reviews the form, edits any fields they want (all remain editable), and submits

---

## Architecture

```
src/app/(dashboard)/dashboard/jobs/new/page.tsx   ← orchestrator (owns shared state)
├── src/components/jobs/job-intake-chat.tsx        ← left panel (new)
└── src/components/jobs/job-form.tsx               ← right panel (updated)

src/app/api/ai/job-intake/route.ts                 ← new API route (port of Express service)
```

### Shared state (owned by `jobs/new/page.tsx`)

| State | Type | Description |
|---|---|---|
| `currentFields` | `Partial<JobIntakeFields>` | Fields extracted by AI so far |
| `isComplete` | `boolean` | Whether AI has enough info |

Both components receive these as props. `JobIntakeChat` fires `onFieldsUpdate(fields)` and `onComplete()` callbacks. `JobForm` reads `prefilledValues` and `isReady`.

**`JobIntakeFields` type** (defined in `src/lib/jobs/types.ts`):
```ts
export type JobIntakeFields = Pick<Job,
  | 'title' | 'description' | 'scope' | 'scope_other'
  | 'location_city' | 'location_state' | 'start_date'
  | 'proposal_deadline' | 'estimated_duration'
  | 'budget_min' | 'budget_max' | 'budget_type'
>
```

---

## API Route — `POST /api/ai/job-intake`

**Request body:**
```ts
{
  messages: { role: 'user' | 'assistant', content: string }[]
  currentFields: Partial<JobIntakeFields>
}
```

**Response:**
```ts
{
  reply: string
  quickOptions: string[]
  updatedFields: Partial<JobIntakeFields>
  isComplete: boolean
}
```

**Logic:** Direct port of `PTS_EHSCN_BackEnd/src/services/chat-intake.service.js` with the following changes:

- Model stays `claude-sonnet-4-6`
- Tool `update_job_fields` schema updated to match new platform fields (see Field Mapping below)
- System prompt updated to include Policy Development and Consulting as scope options
- Drop `category` and `urgency` tool fields (not in new platform)

---

## Field Mapping — Old Service → New Platform

| Old AI field | New platform field | Notes |
|---|---|---|
| `projectTitle` | `title` | Direct |
| `scopeOfService` (array) | `scope` (single `JobScope`) | Array → single; updated enum |
| `workDescription` | `description` | Direct |
| `projectLocation` ("City, State") | `location_city` + `location_state` | Split on comma in API route |
| `startDate` (YYYY-MM-DD) | `start_date` | Direct |
| `budget` (number) | `budget_min` + `budget_type` | AI also extracts `budget_type` and `budget_max` for range |
| *(new)* | `proposal_deadline` | Optional — AI asks if timeline is discussed |
| *(new)* | `estimated_duration` | Optional — AI asks if duration is mentioned |
| `category` | *(dropped)* | Not in new platform |
| `urgency` | *(dropped)* | Not in new platform |

**New `scope` enum for AI tool:**
```
audit | compliance_assessment | inspection | training | policy_development | consulting | other
```

---

## `JobIntakeChat` Component

**Props:**
```ts
currentFields: Partial<JobIntakeFields>
onFieldsUpdate: (fields: Partial<JobIntakeFields>) => void
onComplete: () => void
```

**Behavior:**
- On mount: sends one API request with `messages: []` to trigger the opening greeting. The API route detects an empty array and seeds `[{role: "user", content: "start"}]` before calling Anthropic, which causes the AI to produce its greeting via `ask_followup`
- Maintains `messages` state locally (array of `{role, content}`)
- On user submit: appends user message, POSTs to `/api/ai/job-intake`, appends AI reply
- Renders quick-option chips below AI messages; clicking a chip sends it as a message
- Shows typing indicator (3-dot animation) while request is in-flight
- Input disabled during pending requests
- When `isComplete` received from API: calls `onComplete()`, shows banner

---

## `JobForm` Changes

**New props:**
```ts
prefilledValues?: Partial<JobIntakeFields>
isReady?: boolean
```

- When `prefilledValues` changes, controlled inputs update; changed fields flash a brief aqua highlight
- When `isReady` is false: "Post Job" button is disabled, form container has muted border
- When `isReady` is true: form border turns aqua, button activates
- All fields remain editable regardless of `isReady`

---

## Environment

Add to `.env.local`:
```
ANTHROPIC_API_KEY=<from PTS_EHSCN_BackEnd/.env>
```

---

## What Is Not In Scope

- Streaming responses (can be added later via Vercel AI SDK)
- Saving draft chat sessions
- File attachments in the job posting (old platform had this — intentionally excluded from new platform)
- Insurance / payment terms fields (old platform Step 2/3 — intentionally excluded)
