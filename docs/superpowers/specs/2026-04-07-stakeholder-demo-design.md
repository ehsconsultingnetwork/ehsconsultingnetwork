# Stakeholder Demo — Design Spec

**Date:** 2026-04-07  
**Status:** Approved  
**Goal:** A shareable link (`/demo/start`) that walks internal stakeholders (Cameron + Brandon) through the full client → consultant → client loop, using real AI and the real platform, with a right-sidebar narrative explaining the value at each step.

---

## Background

EHSCN's new Next.js platform has AI-assisted job posting, bidding, and bid management built and working. The stakeholders need to experience the platform end-to-end without creating accounts. This demo wraps the real platform in a guided shell that:

1. Auto-logs them in as demo accounts
2. Provides step-by-step narrative context with time-savings callouts
3. Handles role switching (client → consultant → client) transparently
4. Ends with a summary screen quantifying what just happened

---

## User Flow

| Step | Role | Platform Page | Sidebar Narrative |
|------|------|---------------|-------------------|
| 1 — Welcome | — | Full-screen welcome | What you're about to see |
| 2 — AI Job Intake ★ | Client | `/dashboard/jobs/new` | Old platform: ~8 min · New: ~90 sec |
| 3 — Job Posted | Client | `/dashboard/jobs/[id]` | Live immediately, no approval delay |
| 4 — Consultant Bids | Consultant | `/dashboard/discover` + bid form | YellowBird: 24–48 hr matching · EHSCN: instant |
| 5 — Accept Bid | Client | `/dashboard/jobs/[id]` | One-click hire, consultant notified instantly |
| Summary | — | `/demo/summary` | Full timeline + time-savings stat |

**Total experience time:** ~5 minutes.

---

## Entry Point

`/demo/start` performs three things server-side before redirecting to step 1:

1. Signs in as `client@ehscn-demo.com` (password: `EhsCnDemo2026!`) using Supabase `signInWithPassword`
2. Resets demo data — deletes all jobs owned by the demo client and all bids placed by the demo consultant, so each walkthrough starts clean
3. Redirects to `/demo/step/2` (step 1 is a welcome screen, shown before sign-in completes if needed — but for simplicity, step 1 IS the welcome screen at `/demo/start` before the button click)

The shareable link Cameron receives is simply `https://ehscn-platform.vercel.app/demo/start`.

---

## Layout — `DemoShell`

```
┌─────────────────────────────────┬──────────────────────────┐
│                                 │  Step 2 of 5             │
│                                 │  ─────────────────────   │
│       Platform (65%)            │  Post a Job with AI      │
│                                 │                          │
│  /dashboard/jobs/new            │  The old platform had a  │
│  [AI chat + form]               │  3-step form (~8 min).   │
│                                 │  Describe your project   │
│                                 │  — the AI fills it.      │
│                                 │                          │
│                                 │  ⚡ Old: ~8 min          │
│                                 │     New: ~90 sec         │
│                                 │                          │
│                                 │  [Next: Review Job →]    │
└─────────────────────────────────┴──────────────────────────┘
```

- **Left (65%):** The real platform rendered inside the demo shell. No iframes — the demo routes render actual dashboard pages inside a layout that injects the shell.
- **Right (35%):** `DemoStepSidebar` — step counter, title, 2-3 sentence narrative, optional callout stat (aqua left-border box), CTA button.
- **Progress dots:** 5 dots at the top of the sidebar, filled as steps complete.
- The regular site nav/header is **hidden** during the demo — the demo shell is the only chrome.

---

## Step Configuration

All step content lives in `src/components/demo/demo-steps.ts`:

```ts
export type DemoStep = {
  step: number;
  role: 'client' | 'consultant';
  title: string;
  narrative: string;
  callout?: { old: string; new: string };
  cta: {
    label: string;
    action: 'next' | 'switch-to-consultant' | 'switch-to-client' | 'summary';
  };
  platformPath: (ctx: { jobId?: string }) => string;
};

export const DEMO_STEPS: DemoStep[] = [
  {
    step: 2,
    role: 'client',
    title: 'Post a Job with AI',
    narrative: "The old platform had a 3-step form that took ~8 minutes on average. Just describe your project — the AI fills the form for you.",
    callout: { old: '~8 min (3-step form)', new: '~90 sec (1 conversation)' },
    cta: { label: 'Review & Post →', action: 'next' },
    platformPath: () => '/dashboard/jobs/new',
  },
  {
    step: 3,
    role: 'client',
    title: 'Job Posted',
    narrative: "Your job is live and visible to qualified consultants immediately. No admin bottleneck — consultants can start bidding right away.",
    cta: { label: 'See the Consultant View →', action: 'switch-to-consultant' },
    platformPath: ({ jobId }) => `/dashboard/jobs/${jobId}`,
  },
  {
    step: 4,
    role: 'consultant',
    title: "The Consultant's Side",
    narrative: "This is what a consultant sees when they log in. Your job appears in their discovery feed, filtered by their expertise and location. Find it and place a bid.",
    callout: { old: 'YellowBird: 24–48 hr matching', new: 'EHSCN: instant visibility' },
    cta: { label: 'Back to Client View →', action: 'switch-to-client' },
    platformPath: () => '/dashboard/discover',
  },
  {
    step: 5,
    role: 'client',
    title: 'Hire the Consultant',
    narrative: "You have a bid. Review the amount, timeline, and consultant profile — then accept with one click. The consultant is notified instantly.",
    cta: { label: 'Accept Bid → See Summary', action: 'summary' },
    platformPath: ({ jobId }) => `/dashboard/jobs/${jobId}`,
  },
];
```

---

## URL Structure

| URL | What it renders |
|-----|-----------------|
| `/demo/start` | Welcome screen → triggers login + reset → redirects to `/demo/step/2` |
| `/demo/step/2` | DemoShell wrapping `/dashboard/jobs/new` |
| `/demo/step/3?job=[id]` | DemoShell wrapping `/dashboard/jobs/[id]` |
| `/demo/step/4?job=[id]` | DemoShell wrapping `/dashboard/discover` |
| `/demo/step/5?job=[id]` | DemoShell wrapping `/dashboard/jobs/[id]` (as client) |
| `/demo/summary?job=[id]` | Full-screen summary — no platform content |

The `job` query param is set after the job is created in step 2 and carried through all subsequent steps.

---

## Role Switching

`/api/demo/switch-role` accepts `{ target: 'client' | 'consultant', redirectTo: string }`:

1. Calls Supabase `signInWithPassword` with the appropriate demo credentials
2. Sets the Supabase session cookie
3. Returns a redirect response to `redirectTo`

Demo credentials:
- **Client:** `client@ehscn-demo.com` / `EhsCnDemo2026!`
- **Consultant:** `consultant@ehscn-demo.com` / `EhsCnDemo2026!`

Role switches happen at:
- Step 3 CTA → signs in as consultant → `/demo/step/4?job=[id]`
- Step 4 CTA → signs in as client → `/demo/step/5?job=[id]`

---

## Auto-Approval of Demo Jobs

Jobs created by `client@ehscn-demo.com` must be immediately visible to consultants (status `approved`) — the normal admin approval queue would break the demo flow.

Implementation: after the job is created and Cameron is redirected to `/demo/step/3?job=[id]`, a server action is called to set `status = 'approved'` on the job. This is handled in the `/demo/step/3` page's server-side load — it checks if the job's status is `pending_approval` and, if so, updates it before rendering.

---

## Data Reset (`/api/demo/reset`)

Called at the start of each demo session from `/demo/start`:

1. Delete all jobs where `client_id = [demo client user id]`
2. Delete all bids where `consultant_id = [demo consultant user id]`

This uses the Supabase service role key (server-side only) to bypass RLS. Ensures each walkthrough is a clean slate.

---

## Summary Screen (`/demo/summary`)

Full-width, no sidebar. Content:

```
✓ Here's what just happened in ~5 minutes

[Timeline]
  Post job via AI chat    →   ~90 seconds
  Job live to consultants →   Instant
  Consultant placed bid   →   Within minutes
  Job hired               →   One click

Old platform equivalent: ~2 days (3-step form + admin approval + manual matching)

[Explore the Platform →]   [Book a Call →]
```

The "Explore the Platform" CTA links to `/dashboard` (the real dashboard, still logged in as demo client).

---

## File Structure

```
src/app/(demo)/
  demo/
    start/
      page.tsx              ← welcome screen + "Start Demo" button
      actions.ts            ← login + reset server actions
    step/
      [step]/
        page.tsx            ← DemoShell wrapper; auto-approves job on step 3
    summary/
      page.tsx              ← full-width summary screen

src/components/demo/
  demo-shell.tsx            ← layout: 65/35 split, hides normal nav
  demo-step-sidebar.tsx     ← step counter, title, narrative, callout, CTA
  demo-steps.ts             ← DEMO_STEPS config array

src/app/api/demo/
  switch-role/
    route.ts                ← signs in as client or consultant, redirects
  reset/
    route.ts                ← deletes demo jobs + bids (service role)
```

---

## What Is Not In Scope

- Mobile layout (stakeholders will view on desktop)
- Email notifications during the demo (demo accounts do not trigger emails)
- Admin dashboard demo (not part of the client/consultant loop)
- Any real payment or agreement signing
- Saving/resuming a demo session (each `/demo/start` is a fresh run)
