# EHS Consulting Network — Scope of Work

**Prepared for:** Safety Knights (Brandon Raczkowski, Kamryn Johnson)
**Prepared by:** Damon Bodine
**Date:** March 19, 2026
**Version:** 1.0

---

## Executive Summary

The EHS Consulting Network platform is generating inbound jobs but losing revenue due to friction at critical handoff points: scheduling delays after job submission, a complex intake form that clients abandon, and manual admin workflows that slow consultant matching.

This scope of work defines four targeted improvements designed to close those gaps — reducing the time from "client has a need" to "consultant is matched and engaged" from days to minutes.

---

## The Core Problem

Based on our March 17 kickoff, we identified a repeating pattern:

1. **Client submits a job** → but the form is too complex, so they submit incomplete info or abandon entirely
2. **EHSCN team needs to follow up** → but scheduling a discovery call takes days of email back-and-forth
3. **Job sits waiting** → consultants don't have enough info to bid, or don't know the job exists
4. **Revenue is left on the table** → qualified consultants miss qualified jobs

Each improvement below targets a specific link in this chain.

---

## Phase 1 — Immediate Improvements

### 1.1 Real-Time Calendar Booking

**The pain:** After a client submits a job, scheduling a discovery call is manual — emails go back and forth for days while momentum dies.

**The fix:** A "Book a Discovery Call" button appears at every key conversion point in the platform. One click opens your Reclaim.ai scheduling page with the client's info pre-filled. The meeting is booked instantly.

**Where it appears:**
- Job submission confirmation screen — client books immediately after posting
- Bid acceptance — when a client selects a consultant, both parties can book a kickoff
- Client registration — new clients can schedule an intro call on signup
- Admin panels — your team can send booking links when reviewing jobs or approving consultants

**What we deliver:**
- Reusable booking button integrated across the client portal and admin panel
- Pre-filled context (client name, email, job title) passed to Reclaim automatically
- Configurable booking URL — swap the link anytime without code changes

**What this unlocks:** Clients book while the project is top of mind. No more chasing. Your calendar fills itself.

---

### 1.2 Simplified Job Submission Form

**The pain:** The current form has 4 steps and 18+ fields. Clients either abandon it or rush through with minimal information. As Kamryn put it: *"The consistent feedback is that it's really time consuming and the interface is not the simplest to use."*

**The fix:** A streamlined 2-step form with progressive disclosure:

- **Step 1 (Required — 5 fields):** Project title, service type, description, location, and start date. That's it. This is enough to post a job.
- **Step 2 (Optional — expandable):** Budget, insurance requirements, payment terms, and proposal deadline appear in collapsible accordion sections. Clients fill in what they know and skip the rest.

Clients can submit directly from Step 1 — the success screen shows the calendar booking button so your team fills in the gaps during the discovery call.

**What we deliver:**
- Redesigned 2-step form replacing the current 4-step wizard
- Smart defaults (proposal deadline auto-set to 14 days out)
- "Skip details & submit" shortcut from Step 1
- Calendar booking button on the success screen (ties into item 1.1)

**What this unlocks:** Job submission takes under 2 minutes. Clients stop abandoning. Your team captures intent immediately and fills in details during the call rather than before it.

---

### 1.3 AI-Assisted Job Intake

**The pain:** Clients don't know what information you need. Brandon described the problem: *"They usually just put a very basic description... there's not enough discovery done around what their job actually is off the bat."* Kamryn's vision: *"If I can just explain that to an AI tool that can populate a job, that could be big."*

**The fix:** When a client clicks "Post a New Job," they choose between the traditional form and an AI-assisted conversation. The AI acts as a project interviewer — asking targeted questions one at a time and building the job posting in real time.

**How the conversation works:**
1. Client selects "Tell us what you need (AI assisted)"
2. The AI greets them and asks: *"What kind of EHS work do you need done?"*
3. Quick-select chips appear for common answers (Safety Audit, Compliance Assessment, Training, etc.)
4. The AI follows up: *"Where is the facility located?"* → *"About how many employees?"* → *"When do you need this done?"*
5. A **live form preview** on the right side of the screen shows fields filling in as the client answers — they see their job posting taking shape in real time
6. After 5-7 questions, the AI presents the completed form for review and the client submits

**Why this works reliably:** The AI uses structured output — it doesn't generate free-form text and hope for the best. Each response is constrained to the exact fields in your job posting form (title, scope, location, description, dates, budget). The system guarantees consistent data quality regardless of how the client phrases their answers.

**What we deliver:**
- Chat interface with EHS-aware AI interviewer
- Live form preview panel with real-time field population and progress tracking
- Choice screen: "Fill out form" vs. "Tell us what you need"
- Review step before final submission — client can edit any field before posting
- Graceful fallback — if the AI has trouble, clients can switch to the traditional form at any point

**What this unlocks:** Clients describe their needs in plain language. The AI translates that into a complete, structured job posting. No more incomplete submissions. No more "I don't know what information you need."

---

### 1.4 Admin Job Editor Redesign

**The pain:** When Kamryn's team needs to review or edit a submitted job, the details are spread across 9 separate tabs in a popup dialog. Finding the right field means clicking through tabs. The save button disappears when you scroll.

**The fix:** All 9 tabs flattened into a single scrollable page with a sticky sidebar for instant navigation.

**Layout:**
- **Left sidebar (always visible):** Quick-jump links to each section, job status badge, job ID, and Save / Approve buttons that never scroll out of view
- **Main area:** All form sections stacked vertically — scroll to see everything, or click a sidebar link to jump directly

**Sections (in order):**
1. Basic Information (title, location, scope, description, dates)
2. Client Information (read-only)
3. Assigned Consultants (search and assign)
4. Budget & Insurance
5. Payment & Terms
6. Files (uploaded documents)
7. Transactions (payment tracking)
8. Notes
9. System (IDs, timestamps, status)

**What we deliver:**
- Single-page job editor replacing the current 9-tab dialog
- Sticky sidebar with section navigation and persistent action buttons
- Active section highlighting as you scroll
- All existing functionality preserved — just a better layout

**What this unlocks:** Your team sees everything at a glance. No more tab-hunting. Save and Approve are always one click away.

---

## Phase 2 — Future Enhancements

These items were discussed in the kickoff but are deferred until Phase 1 is delivering results.

### 2.1 SMS Notifications to Consultants

Automatically text consultants when new qualified jobs match their expertise and location. Consultants reply YES or NO via SMS to express interest — no login required. Admin sees a list of interested consultants on each job.

*Requires: Twilio account setup, phone number verification for consultants*

### 2.2 Frontend Website Improvements

SEO optimization, blog/content pages, client testimonials, and credibility elements. As Brandon noted: *"We need to focus on being able to execute on the jobs we get in today before we worry about getting more passively."*

---

## How We Work

**Development approach:**
- All work is built and tested locally against a dedicated test database (separate from production)
- No changes touch production until Param reviews and approves the code
- Each improvement is independent — they can be tested and deployed one at a time
- The existing technology stack is fully preserved (no framework changes, no breaking changes)

**The only new external dependency** is the AI service for the chatbot (1.3). Everything else uses the existing platform infrastructure.

**Environments:**

| Environment | Purpose | Status |
|-------------|---------|--------|
| Local dev | Development and initial testing | Active |
| Test server | Stakeholder review and QA | Param provisioning test database |
| Production | ehsconsultingnetwork.com | Untouched until reviewed and approved |

---

## Next Steps

1. **Today (March 19):** Review this scope of work; demo prototypes of Phase 1 items
2. **This week:** Incorporate Kamryn's prioritized feedback; refine implementations
3. **Delivery:** Final implementations submitted for Param's code review
4. **Deployment:** Staged rollout to production after stakeholder sign-off
