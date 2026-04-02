# EHSCN Platform — Feature Map & Build Roadmap

**Current state:** Phase 1 complete — 5 marketing pages + auth shell + Supabase + deployed
**Live URL:** https://ehscn-platform.vercel.app
**Pace:** Phase 1 scoped at ~10 hrs, delivered in ~2 hrs

---

## What's Live Now (Phase 1)

| Page | URL | Status |
|------|-----|--------|
| Homepage | `/` | ✅ Live |
| FAQ & Resources | `/resources` | ✅ Live |
| Contact Us | `/contact` | ✅ Live — form saves to database |
| How It Works | `/how-it-works` | ✅ Live |
| Blog / Updates | `/blog` | ✅ Live |
| Sign In | `/login` | ✅ Live — Supabase auth |
| Sign Up | `/signup` | ✅ Live — Client/Consultant role selection |
| Dashboard | `/dashboard` | ✅ Live — post-login welcome |
| All other pages | `/*` | ✅ Coming Soon with feature descriptions |

**Auth & Database:** 3 roles (Client, Consultant, Admin), RLS policies tested, auto-profile creation on signup.

---

## Roadmap: Three Layers

We're building against three targets simultaneously:

1. **Their existing platform** — what Cameron's team already has (Angular + Express + MongoDB)
2. **YellowBird** — the competitor with a 3-year head start
3. **Differentiation** — features neither platform has that give EHSCN an edge

---

## Sprint 2A: Job Posting + Core Pages (~10 hrs billed / ~2-3 hrs actual)
*Goal: Clients can post jobs. Marketing pages fleshed out.*

### Platform Features

| Route | Feature | What It Does |
|-------|---------|-------------|
| `/dashboard/jobs/new` | **Post a Job** | Multi-step form: title, scope, location (map), budget, insurance requirements, file uploads, payment terms |
| `/dashboard/jobs/chat-intake` | **AI Job Intake** | Chat with AI to create a job posting conversationally — extracts fields from natural language |
| `/dashboard/jobs` | **My Jobs (Client)** | List jobs by status (Pending/Approved/In Progress/Completed/Closed), search, filters, actions |
| `/dashboard/jobs/[id]` | **Job Details** | Full job view, see bids, accept/reject, export PDF, extend deadline |
| `/dashboard` | **Role-Based Dashboard** | Client: job status cards + stats. Consultant: available jobs + earnings. Admin: platform metrics |

### Marketing Pages (from wireframes — content build, no backend)

| Route | Source Wireframe |
|-------|-----------------|
| `/about` | `variant-5/05-about.html` |
| `/consultants` | `variant-5/08-become-consultant.html` |
| `/services`, `/services/audits`, `/services/training`, `/services/policy`, `/services/consulting` | `variant-5/02, 11, 13, 14, 15` |
| `/terms`, `/privacy` | `variant-5/42, 43` |

---

## Sprint 2B: Bidding + Admin (~10 hrs billed / ~2-3 hrs actual)
*Goal: Consultants can bid. Admin can approve everything.*

### Platform Features

| Route | Feature | What It Does |
|-------|---------|-------------|
| `/dashboard/discover` | **Job Discovery** | Browse available jobs with filters (budget, deadline, location, scope, insurance) |
| `/dashboard/bids` | **My Bids (Consultant)** | Track bids by status, earnings stats, success rate |
| `/dashboard/bids/[id]` | **Bid Details** | Amount, timeline, agreement status, project status, actions |
| `/dashboard/admin` | **Admin Dashboard** | User counts, job counts, weekly trends chart |
| `/dashboard/admin/consultants` | **Consultant Approvals** | Review applications, verify credentials/insurance, approve/deny |
| `/dashboard/admin/jobs` | **Job Management** | Approve/reject jobs, assign consultants, track transactions |
| `/dashboard/admin/clients` | **Client Management** | View/edit accounts, add notes |

### Marketing Pages

| Route | Source Wireframe |
|-------|-----------------|
| `/industries/*` (8 pages) | `variant-5/04, 12, 16-22` |

---

## Sprint 2C: Communication + Contracts (~10 hrs billed / ~3-4 hrs actual)
*Goal: Users can message, sign agreements, complete projects.*

| Route | Feature | What It Does |
|-------|---------|-------------|
| `/dashboard/messages` | **Real-Time Chat** | Conversations with file sharing, read receipts, reply threading |
| `/dashboard/agreements/[id]` | **Digital Agreement** | Terms display, signature pad, IP logging |
| `/dashboard/jobs/[id]/complete` | **Project Completion** | Submit deliverables → client verify → reject/resubmit → confirm |
| `/dashboard/jobs/[id]/rate` | **Rating System** | 1-5 stars with feedback, both directions |
| *(all pages)* | **Notifications** | In-app real-time alerts via Supabase Realtime |

### Marketing Pages

| Route | Source Wireframe |
|-------|-----------------|
| `/resources/case-studies` | `variant-5/09-case-studies.html` |
| `/resources/podcast` | `variant-5/24-podcast.html` |
| `/resources/events` | `variant-5/23-events.html` |

---

## Sprint 2D: Profiles + Email + Polish (~10 hrs billed / ~2-3 hrs actual)
*Goal: Full profiles, email notifications, production polish.*

| Route | Feature | What It Does |
|-------|---------|-------------|
| `/dashboard/profile` | **Consultant Profile** | Certifications, insurance, 15+ expertise areas, industries, languages, travel prefs |
| `/dashboard/profile` | **Client Profile** | Company info, job stats dashboard, recent/active jobs |
| `/dashboard/settings` | **Settings** | Email, password, notification preferences, account management |
| `/dashboard/transactions` | **Transactions** | Payment history, filtering, stats |
| *(background)* | **Email Notifications** | Welcome, bid received, bid status, agreement, completion, password reset |
| *(background)* | **File Upload System** | Chunked uploads with progress, document storage |
| *(background)* | **PDF Export** | Async job detail export with progress tracking |

### Marketing Pages

| Route | Source Wireframe |
|-------|-----------------|
| `/careers` | `variant-5/38-careers.html` |
| `/referral` | `variant-5/10-referral-program.html` |

---

## Beyond Parity: YellowBird Features + EHSCN Differentiators

Once we hit parity with the existing platform (~Sprints 2A-2D), these are the features that put EHSCN ahead of YellowBird.

### What YellowBird Has That We'd Add

| Feature | YellowBird Status | Priority | Sprint |
|---------|-------------------|----------|--------|
| **AI Job Matching** | Live (Oct 2025) | High | 2A (basic) → 3A (AI) |
| **Stripe Payments** | Live (May 2025) — consultant payouts in 7-14 days | High | 3A |
| **Background Checks** | Required for all consultants | High | 3A |
| **Insurance Tracking** | Dashboard with expiration alerts, auto-pause on lapse | High | 3A |
| **Job Drafts** | Save incomplete postings, resume later | Medium | 2A |
| **Standby List** | Backup queue for already-matched jobs | Medium | 3B |
| **Credential Verification** | Automated against national databases | Medium | 3A |
| **Consultant Onboarding Pipeline** | Kanban: Applied → Background → Credentials → Insurance → Active | Medium | 3A |

### What EHSCN Can Do That YellowBird Doesn't

| Differentiator | Why It Matters | Sprint |
|----------------|---------------|--------|
| **Public Consultant Directory** | YellowBird hides profiles behind matching — EHSCN lets clients browse and choose | 3B |
| **Published Pricing** | YellowBird claims "transparent" but hides rates — EHSCN publishes starting prices | 2A (content) |
| **Environmental Services** | YellowBird ignores the "E" in EHS — EHSCN covers environmental compliance | 2A (content) |
| **Real-Time Booking** | YellowBird takes 24-48 hrs to match — EHSCN shows live availability + instant book | 3B |
| **Named Testimonials** | YellowBird uses anonymous quotes — EHSCN uses real names + photos | 2A (content) |
| **ROI Calculator** | Interactive tool showing potential savings vs traditional staffing | 3B |
| **Mobile-First Field Access** | YellowBird is web-only — EHSCN optimized for safety managers on-site | 3B |
| **Regulatory Update Center** | Track OSHA/EPA changes — neither platform does this | 3B |

---

## Full Timeline Summary

| Phase | Scope | Billed | Actual (est.) | Status |
|-------|-------|--------|---------------|--------|
| **Phase 1** | Base website + auth + DB | 10 hrs | 2 hrs | ✅ **Done** |
| **Sprint 2A** | Jobs + dashboards + core pages | 10 hrs | 2-3 hrs | Next |
| **Sprint 2B** | Bidding + admin + industry pages | 10 hrs | 2-3 hrs | Planned |
| **Sprint 2C** | Chat + contracts + notifications | 10 hrs | 3-4 hrs | Planned |
| **Sprint 2D** | Profiles + email + polish | 10 hrs | 2-3 hrs | Planned |
| **Phase 3A** | Payments + compliance + verification | 10 hrs | 3-4 hrs | Future |
| **Phase 3B** | Differentiators (directory, booking, ROI) | 10 hrs | 3-4 hrs | Future |
| **Total to full platform** | | **~70 hrs** | **~20 hrs actual** | |

---

## What Cameron Sees Tomorrow

Every page in the site is either:
- **Live** — fully built and functional
- **Coming Soon** — with the feature name, icon, and description of what it will do

He can click through the entire navigation and see exactly what's planned at every URL. The roadmap above maps each feature to a sprint and estimated timeline.
