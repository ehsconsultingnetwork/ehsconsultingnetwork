# EHSCN Platform Improvements — Design Spec

**Date:** 2026-03-19
**Status:** Draft
**Stakeholders:** Kamryn Johnson (Operations), Brandon Raczkowski (Business), Param Sagparia (Engineering), Damon Bodine (Engineering)

---

## Problem Statement

The EHS Consulting Network platform is losing revenue due to friction at multiple points in the job lifecycle:

1. **Scheduling friction** — Jobs sit idle while the team emails back and forth to schedule discovery calls
2. **Job submission friction** — The 4-step, 18+ field wizard causes client drop-off; submitted jobs lack critical information
3. **Admin workflow friction** — Editing job details requires navigating 9 separate tabs in a modal dialog

These three problems compound: incomplete job submissions require manual follow-up, which requires scheduling, which delays consultant matching, which loses revenue.

---

## Solution Overview

Four improvements across two phases:

| Phase | Item | Impact |
|-------|------|--------|
| **1 (Demo)** | Calendar booking (Reclaim.ai embed) | Eliminates scheduling email chains |
| **1 (Demo)** | Simplified 2-step job form | Reduces submission abandonment |
| **1 (Demo)** | AI chatbot job intake | Clients describe needs conversationally; AI populates the form |
| **1 (Demo)** | Admin single-form job editor | Admin edits jobs on one scrollable page instead of 9 tabs |
| **2 (Future)** | SMS notifications to consultants (Twilio) | Consultants get texted when qualified jobs post; reply YES/NO |

---

## Phase 1 Designs

### 1. Calendar Booking — Reclaim.ai Embed

**Approach:** Embed Reclaim scheduling link at key conversion points.

**New component:** `BookingButton` — standalone Angular component.

**Placement:**
- Job submission success screen (after `POST /jobs/save` in `jobs-add-dialog.ts`)
- Bid acceptance notification (when client accepts a bid in `job-details.ts`)
- Client registration confirmation (`client-register.ts`)
- Admin panel: `jobsEdit` dialog and `approvalsEdit` dialog — "Schedule Meeting" button

**Behavior:**
- Opens Reclaim booking URL in new tab
- Passes context via URL params: `?name={userName}&email={userEmail}&context={jobTitle}`
- Reclaim handles availability, calendar sync, invite delivery

**Configuration:** `RECLAIM_BOOKING_URL` environment variable on frontend.

**Backend changes:** None.

**Files modified:**
- `environment.ts` / `environment.development.ts` — add `reclaimBookingUrl`
- New: `shared/booking-button/booking-button.ts`
- `features/jobs/jobs-add-dialog/jobs-add-dialog.ts` — add to success state
- `features/jobs/job-details/job-details.ts` — add to bid acceptance flow
- `features/auth/client-register/client-register.ts` — add to confirmation
- Admin: `features/jobs/jobsEdit/` — add Schedule Meeting button
- Admin: `features/approvals/approvalsEdit/` — add Schedule Meeting button

---

### 2. Simplified Job Submission — Smart 2-Step Form

**Approach:** Collapse 4-step Material Stepper into 2 steps with progressive disclosure.

**Step 1 — Essentials (5 required fields + optional file upload):**
- Project title
- Scope of service (chip multi-select)
- Work description (textarea)
- Location (Mapbox autocomplete — reuses existing `mapbox.service.ts`)
- Start date
- File upload (optional, reuses existing `chunked-upload.service.ts`)

**Step 2 — Optional Details (accordion sections, all collapsed by default):**
- Budget & Payment (budget amount, payment terms, payment method)
- Insurance Requirements (insurance types, coverage amounts)
- Proposal Deadline (defaults to 14 days from now if not set)
- Excluded Contractors (text)

**Key behavior changes:**
- Submit button available from Step 1 ("Skip details and submit now")
- Step 2 shows green banner: "Your job will be posted. Add details below for better-matched proposals."
- Proposal deadline auto-defaults to 14 days out
- Budget and insurance become optional

**Success screen:** Shows confirmation + `BookingButton` component from Design #1.

**Backend changes:** Minimal — `POST /jobs/save` already accepts optional fields. Frontend stops requiring them.

**Files modified:**
- `features/jobs/jobs-add-dialog/jobs-add-dialog.ts` — major refactor of form structure
- `core/models/job.model.ts` — update `CreateJobRequest` to reflect optional fields

---

### 3. AI Chatbot Job Intake

**Approach:** LLM-guided conversation with structured output via Anthropic SDK tool use.

**Architecture:**

```
Client opens "Tell us what you need" →
  Chat UI component sends message to backend →
  POST /jobs/chat-intake { messages[], extractedFields } →
  Backend calls Claude API with:
    - System prompt (EHS interviewer persona + field schema)
    - Tool definitions (update_job_fields, ask_followup)
    - Conversation history
  Claude responds with tool calls →
  Backend returns { aiMessage, quickOptions[], updatedFields } →
  Frontend updates chat + live form preview panel
```

**Entry point:** Choice screen when clicking "New Job":
- "Fill out form" → existing simplified form (Design #2)
- "Tell us what you need (AI assisted)" → chatbot interface

**Frontend component:** `ChatIntakeComponent` — standalone Angular component with:
- Chat message list (bot + user messages)
- Quick-select chips for known-value fields
- Live form preview panel showing fields populating with progress bar
- Review step at end — populated form for manual editing before submit
- Toggle to switch to traditional form at any point

**Backend endpoint:** `POST /jobs/chat-intake`
- Accepts: `{ messages: Message[], currentFields: Partial<CreateJobRequest> }`
- Returns: `{ reply: string, quickOptions?: string[], updatedFields: Partial<CreateJobRequest>, isComplete: boolean }`
- Uses Anthropic SDK with tool use for structured extraction
- System prompt constrains the AI to the Job model field schema
- JSON schema validator checks extracted data

**Tool definitions for Claude:**
```
update_job_fields: {
  projectTitle?: string,
  scopeOfService?: string[],
  workDescription?: string,
  projectLocation?: string,
  startDate?: string,
  budget?: number,
  category?: string,
  urgency?: string
}

ask_followup: {
  question: string,
  quickOptions?: string[]
}
```

**Conversation flow (5-7 questions):**
1. What kind of EHS work do you need? (with scope chips)
2. Where is the facility? (location)
3. How many employees / what kind of facility? (enriches description)
4. When do you need this done? (start date)
5. Do you have a budget in mind? (optional)
6. Anything else we should know? (catch-all)
7. Review: "Here's what I've got — does this look right?"

**Error handling:** If the Anthropic API call fails or is rate-limited, the chat UI shows a retry prompt: "Sorry, I'm having trouble right now. Click to retry or switch to the form." The user can always toggle to the traditional form at any point.

**State management:** Conversation stored client-side (Angular signal). Each request sends full history. For a 5-7 question flow, context stays well under token limits.

**New environment variables:**
- Backend: `ANTHROPIC_API_KEY`

**Files created:**
- Frontend: `features/jobs/chat-intake/chat-intake.ts`
- Frontend: `features/jobs/chat-intake/form-preview.ts`
- Frontend: `features/jobs/job-entry-choice/job-entry-choice.ts` (choice screen)
- Backend: `src/routes/chat-intake.routes.js`
- Backend: `src/controllers/chat-intake.controller.js`
- Backend: `src/services/chat-intake.service.js`
- Backend: `src/config/anthropic.js`

**Files modified:**
- Frontend: `app.routes.ts` — add chat-intake route
- Backend: `src/app.js` — register chat-intake routes
- Backend: `package.json` — add `@anthropic-ai/sdk` dependency

---

### 4. Admin Single-Form Job Editor

**Approach:** Flatten the existing 9-tab `jobsEdit` dialog into a scrollable single page with sticky sidebar navigation.

**Layout:**
- **Sticky sidebar (200px):** Section jump links, job status badge, job ID, created date, Save/Approve buttons always visible
- **Scrollable content area:** All 9 existing tab sections rendered as continuous form sections with visual dividers

**Sections (in order):**
1. Basic Information — title, location, scope, description, dates
2. Client Information — read-only client details
3. Assigned Consultants — search/add/remove with autocomplete
4. Budget & Insurance — budget, coverage amounts
5. Payment & Terms — payment terms/method, excluded contractors
6. Files — uploaded documents list with metadata
7. Transactions — CRUD table for payments
8. Notes — admin notes
9. System — read-only fields (IDs, timestamps, counts, flags)

**Sidebar features:**
- Active section highlighting (intersection observer tracks scroll position)
- Click-to-scroll to any section
- Job status indicator with color coding
- Persistent Save and Approve/Reject buttons

**Behavior changes from current:**
- No tab switching — everything visible by scrolling
- Save button always accessible (no need to scroll to find it)
- Section headers act as visual anchors

**Backend changes:** None — same API calls, same form data.

**Files modified (in EHSCN-Admin repo at `/Users/damonbodine/EHSCN -Admin/ehs_admin/`):**
- `src/features/jobs/jobsEdit/` — refactor from tab layout to scrollable sections
- New: `src/features/jobs/job-editor-sidebar/` sub-component

---

## Phase 2 (Future)

### 5. SMS Notifications to Consultants (Twilio)

**Deferred to Phase 2.** Design summary for SOW reference:

- Twilio SMS integration via new BullMQ worker (`sms.worker.js`)
- Sends text when qualified jobs are approved, matching by expertise + location
- Consultants reply YES/NO via SMS
- YES creates an "interested" flag on the job; admin sees interested consultants list
- Webhook endpoint `POST /sms/reply` handles inbound messages
- Requires: Twilio account, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` env vars
- Phone number already exists on User model

---

## Technical Constraints

- **Angular 20** — standalone components, signals-based state
- **Express 5** — existing middleware (auth, encryption, validation)
- **MongoDB/Mongoose** — existing models, no schema migrations needed for Phase 1
- **Existing libraries only** — no new frontend frameworks. Exception: `@anthropic-ai/sdk` for backend AI integration
- **No breaking changes to existing API contracts** — new endpoints only
- **DigitalOcean Spaces** for file storage (not GridFS)
- **Param reviews and merges** all changes to production

## Testing Strategy

- Manual testing against local dev environment (MongoDB localhost, Redis localhost)
- Param creates test MongoDB instance for staging
- Browser-based smoke testing of each feature
- AI chatbot tested with representative EHS job descriptions

## Environment Setup

- Frontend: `ng serve` on port 4200
- Backend: `node` on port 3007
- Admin: `ng serve` on port 4201
- MongoDB: `localhost:27017` (Docker via `docker-compose.yml` in EHSCN-Backend)
- Redis: `localhost:6379` (Docker via same compose file)
