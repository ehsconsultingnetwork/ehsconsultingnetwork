# EHSCN Existing Platform — UX Patterns

**Source:** Existing Angular app screenshots + stakeholder interview transcript + GAP_ANALYSIS.md + MEETING_PREP.md

---

## Client Experience

### Dashboard Layout (`/jobs` — `client-dashboard.png`, `job-created-pending.png`)
- Top navigation bar: orange gradient logo (top-left), tab links "My Jobs | Messages | My Transaction | More", bell icon, user avatar + name (top-right)
- Hero section below nav: "My Jobs" heading with subtitle "Track and manage all your project Jobs"
- Five status category cards displayed in a horizontal row with colored left-border accents:
  - **Pending Jobs** (orange) — jobs awaiting admin review
  - **Out for Bid** (blue) — admin-approved, open for consultant bids
  - **In Progress** (green) — active engagement
  - **Completed** (teal/cyan) — finished work
  - **Closed Jobs** (gray) — archived
- Each card shows a count (e.g. "1 pending") and a small icon (gear, lightning bolt, etc.)
- Below the cards: a full-width search bar ("Search jobs, skills, or companies…") with filter icon and Export button
- Tab-style filters below search: "All | Pending & Out for Bid | In Progress | Completed Jobs"
- Right side of search row: three icon buttons (grid view, filter, export)
- Primary action button "Create Job" — orange/coral gradient, placed top-right of page content area
- Background is white/light gray. Typography is clean sans-serif. Layout is card-heavy.

### Job Creation Flow — 3-Step Modal Dialog (`create-job-step1.png`, `create-job-step2.png`, `create-job-step3.png`)
The dialog opens as a centered modal overlay on top of the dashboard. It uses a multi-step wizard with a progress indicator at the bottom showing "Step 1/3", "Step 2/3", "Step 3/3".

**Step 1 — Project Information:**
- Header: "Create New Job" with subtitle "EHS Consulting Network" and "Tell us about your project requirements"
- Fields visible:
  - "Project Title *" — free-text input, full-width, placeholder "Enter a clear, concise project title"
  - "Scope of Service Needed *" — 5 checkbox options in a 3-column grid: Audit, Compliance Assessment, Inspection, Training, Other
  - "Project Description *" — multi-line textarea (500 character limit, shown as progress indicator bottom-right of textarea)
- Navigation: "← Reset" and "Continue →" buttons at bottom-right
- The modal has an X close button top-right
- Fields for location, file upload, dates, and budget appear to scroll below the visible area or appear after scope selection (not visible in screenshot but documented in code analysis)

**Step 2 — Requirements & Terms:**
- Header: "Requirements & Terms" with subtitle "Insurance and payment requirements"
- "Insurance Requirements *" — 4 checkbox options in 2-column grid: General Liability, Professional Liability, Workers Compensation, Other
- "Payment Terms *" — 4 radio-button pills in a row: 30 Days, 45 Days, 60 Days (shown as "41 Days" in screenshot — possibly a display bug), Other
- Navigation: "← Previous", "← Reset", "Continue →"

**Step 3 — Project Preferences:**
- Header: "Project Preferences" with subtitle "Additional preferences and commitments"
- "Contractor Exclusions" — free-text area, optional, placeholder "List any contractors, companies, or criteria to exclude (optional)"
- "Budget Commitment Level *" — two visible radio options:
  - "Committed to Proceed" — "I will proceed with the project if proposals are within my stated budget range and meet requirements"
  - "Exploratory/Research Only" — (partially cut off in screenshot)
- Navigation: "← Previous", "← Reset", "Submit Project →" (orange gradient button)

**What works:** The modal is visually clean, uses a clear step-counter, and the scope checkboxes are scannable. The "Create Job" CTA placement on the dashboard is clear.

**What doesn't:** No guidance text in the description field, 500-character cap is too small for EHS jobs, no scope-specific conditional questions, location picker relies on Mapbox dropdown (no free-type), no calendar booking triggered after submission.

### Messaging Interface (`client-messages.png`)
- Two-panel layout: left sidebar for conversation list, right pane for active chat
- Left panel: "Messages" heading, search input ("Search conversations…"), empty state with speech bubble icon and "No conversations / Start chatting with consultants or clients"
- Right panel: empty state with large speech bubble icon, "Select a conversation / Choose a conversation from the sidebar to start messaging"
- Minimal chrome — no unread counts, no contact filtering, no attachment previews visible in this state
- Background is white; text is gray; clean Material-style design

---

## Consultant Experience

### Home / Job Browse Interface (`consultant-home.png`, `consultant-sees-job.png`)
- Top navigation: same orange gradient logo, tabs "Home | My Bids | Messages | More", location pin showing "Houston, TX", notification bell, user avatar
- Hero section: large personalized welcome "Welcome Test Consultant" in gradient text (orange-to-purple), subtitle "Unlock opportunities with AI powered job matching that understands your unique skills and career aspirations"
- Search bar: two-field row — "Skills / designations / companies" (left) and "Location" (right) with orange "Search" button
- Below search: "Amazing Opportunities" heading with subtitle "Perfect matches for your career journey"
- "Advanced Filters" toggle button — top-right of results area
- Empty state uses a magnifying glass icon
- When a job is present (`consultant-sees-job.png`): a job card appears showing:
  - Date badge (e.g. "Mar 25")
  - Job title ("Hearing Conservation Study - Austin Office") as a clickable link
  - Location ("Austin, Texas")
  - A pill/badge labeled "Budget Committed" (orange/coral)
  - No bid amount or quick-action button visible on the card itself

**What works:** The welcome message with personalization is a nice touch. The "AI powered job matching" language sets good expectations. The search bar is simple.

**What doesn't:** No "Express Interest" one-tap button on job cards. No notification to consultants when a new global job is approved (they must actively log in and browse). No SMS or push notification channel exists. Card shows minimal info — consultants must click through to get enough detail to decide whether to bid.

### Bid Submission (`bid-dialog-step1.png`)
- Dialog opens as a modal overlay on the consultant's job view
- Header: gradient "Submit Your Bid" heading, subtitle "Complete your full bid submission"
- Two side-by-side panels:
  - **Left panel:** Shows job summary — job title ("Hearing Conservation Study - Austin Office"), job location ("Austin, Texas, United States"), and the client's work description text
  - **Right panel:** Bid input fields:
    - "Start Date *" — date picker with calendar icon, shows "3/18/2026"
    - "Completion Date *" — date picker, shows "4/17/2026"
    - "Your Bid Amount ($) *" — numeric input, placeholder "Order your competitive bid amount"
- Bottom of dialog: "Cancel" and "Continue to Review →" buttons
- No file upload field for proposals. No "Express Interest" shortcut.
- The dialog is compact and visually clean but requires all three fields before proceeding.

**What works:** The side-by-side job summary + bid form is a smart layout — consultants can reference the job description while entering their bid.

**What doesn't:** No way to attach a custom proposal PDF/DOCX. No lightweight "I'm interested, I'll fill details later" path. Requires start date, completion date, AND amount before any interaction is recorded.

### Consultant Registration — 9-Step Wizard (`consultant-register-step1of9.png`)
- Branding: Orange gradient icon/logo at top, "Join Our EHS Network" heading in orange, subtitle "Complete your profile to start consulting with industry leaders"
- Step progress: 9 dots shown in a horizontal row at the top; step 1 is the active green dot, rest are gray
- Step 1 content: Email step — large envelope icon, heading "Let's start with your email", subtitle "We'll use this to create your account and connect you with consultants"
- Background is white; layout is centered and minimal
- Remaining 8 steps (from code analysis): Personal info, Password, Company details, Service areas/industries, Insurance documentation (file uploads required), Emergency contacts, References, Legal agreement

**What works:** The centered minimal layout for step 1 is clean. The progress dots communicate scope upfront.

**What doesn't:** 9 steps is too many for initial onboarding — insurance certificate uploads required before even accessing the platform. Consultants can't browse jobs until all 9 steps are complete. No "save and continue later" option documented. No progressive-disclosure pattern.

### Profile Management
- Route exists at `/consultant/profile` (not screenshotted)
- Settings at `/consultant/settings` (not screenshotted)
- Agreement signing at `/agreement/:bidId/:userId` — digital signature pad, terms acceptance, IP logging

---

## Admin Experience

### Dashboard (`admin-dashboard.png`)
- Full dark theme throughout — near-black background (#1a1a1a approximately), dark gray cards, white text
- Left sidebar navigation: "Safety Knights" logo (top-left, the same app running under a different brand in local dev), nav items: Dashboard, Consultant, Jobs, Clients — text labels with small icons
- Top bar: collapse arrow (top-left), settings gear icon and logout icon (top-right)
- Main content: three large rounded-rectangle stat cards displayed horizontally:
  - "Clients — 1"
  - "Consultants — 1"
  - "Jobs — 1"
- Each card is the same dark charcoal color with white text, no color differentiation, no secondary metrics, no trend indicators
- Large empty area below the stat cards — no charts, no recent activity, no action items
- The dashboard is extremely sparse: raw counts only, no queue of pending approvals, no notification of new jobs awaiting review

### Jobs Management (`admin-jobs.png`)
- Dark theme continues from dashboard
- Content area: search input field at top-left (white input on dark background, placeholder "Search")
- Below search: a table with columns: Job ID | Project Title | Created At | Approved | Actions
- Example row: CNX9226Y6 | Hearing Conservation Study - Austin Office | Mar 17, 2026, 10:56:22 AM
- "Approved" column shows an inline action button group: three buttons — pending (dots "…"), approve (green checkmark), reject (X icon)
- "Actions" column: two icon buttons — edit (pencil) and notes/comments (list icon)
- No status filter tabs, no date range filter, no bulk selection, no export button
- Table is minimal — no pagination, no "showing X of Y" count

### Job Editing Interface (`admin-job-edit.png`)
- Opens as a full modal overlay (dark background, dark card)
- Tab bar across the top with visible tabs: "Basic Information | Client Information | Consultant Selection | Transactions | Budget & Insurance | Payment & Contractors" and a ">" arrow indicating more tabs (Job Description Files, Status & System Fields)
- Currently on "Basic Information" tab:
  - "Project Title *" — full-width text input, prefilled with "Hearing Conservation Study - Austin Office"
  - "Project Location" — full-width text input, prefilled with "Austin, Texas, United States"
  - "Scope of Service (comma separated)" — text input, prefilled with "Audit"
  - "Scope Other" — text input (empty)
  - "Work Description" — large textarea, prefilled with detailed description text
- Footer buttons: "Close", "Save as Draft", "Save"
- All fields have the dark charcoal input style with a floating label pattern
- No visible validation errors or character counters

**What works:** The 8-tab editor is comprehensive and gives admin full control over all job fields. "Save as Draft" prevents accidental overwrites. The tab structure groups related fields logically.

**What doesn't:** No notifications fire when admin edits via this panel (admin backend bypasses main notification system). No audit trail of who changed what, when. No bulk approval actions on the jobs list. The dark-only theme has no contrast adjustment — hard to read for extended use. Tab overflow (right arrow) hides tabs that require discovery.

### User Management
- Routes: `/approvals` (consultant vetting), `/clients` (client management), `/invites` (placeholder — empty)
- Consultant approval flow: view profile, approve/deny/pend status, edit full consultant record, add admin notes
- Client management: view/search all clients, create new clients (auto-generates password), edit full client profile, add admin notes
- No screenshotted but documented: admin can assign specific consultants to private jobs via Consultant Selection tab

---

## Authentication

### Sign-In Page (`gap-signin-page.png`)
- Two-panel horizontal layout:
  - **Left panel (white background):** "Sign in" heading, "Email address" text input with email icon, password input with lock icon, "Forgot password?" link, "Sign In" button (orange gradient, full-width), "Don't have an account?" link, two CTA buttons at bottom: "Signup as Consultant >" and "Signup as Client >"
  - **Right panel (gradient background, orange-to-deep-purple):** EHSCN logo top-right, large "Welcome to EHS Consulting Network" heading in white, subtitle "Network Platform", three feature cards with icons:
    - "Secure & Reliable" (shield icon) — "Enterprise-grade security with end-to-end encryption"
    - "Secure & Reliable" (shield icon — appears duplicated, likely a placeholder bug)
    - "Team Sync" (group icon) — "Real time collaboration"
- The split-panel design is standard and recognizable. The gradient right panel creates visual weight and brand presence.
- No social login (Google, LinkedIn)
- No "remember me" checkbox
- The right panel's duplicate "Secure & Reliable" label is a content bug

### Registration Flow
- Two separate paths from sign-in: "Signup as Consultant" and "Signup as Client"
- Consultant: 9-step wizard (detailed above)
- Client: shorter registration flow (no screenshot captured, fewer steps than consultant)
- Password reset: OTP-based flow at `/forgot-password`

---

## Patterns to Keep

- **Split sign-in panel** — the two-column auth layout with gradient right side is professional and readable. Worth preserving the structure.
- **Job status card row on client dashboard** — the five colored category cards give at-a-glance job pipeline state. The visual separation by color and count is useful.
- **Personalized consultant welcome message** — "Welcome [Name]" with motivational subtitle is warm and engaging on first login.
- **Two-panel bid dialog** — showing job description alongside bid input fields prevents context switching. Keep this pattern.
- **Step counter on job creation wizard** — "Step 1/3" at the bottom sets expectations. Keep progress indicators on any multi-step flow.
- **Real-time messaging infrastructure** — Socket.IO chat is already built and functional. The two-panel Messages layout (sidebar + active chat) is a familiar pattern.
- **Role-separated navigation** — clients and consultants see different nav items appropriate to their context. Admin is fully separate. This is correct.
- **Digital agreement/signature flow** — the contract signing with digital signature pad, IP logging, and terms acceptance is a strong trust signal for platform legitimacy.
- **Advanced Filters toggle** — the collapsible filter panel on the consultant job browse page reduces clutter for simple searches while remaining accessible.
- **Admin 8-tab job editor** — the comprehensive tabbed editor provides the depth Cameron requested for admin-side job management. The "Save as Draft" safety net is good practice.

---

## Patterns to Improve

### From Gap Analysis
- **Email worker is disabled** — all email notifications are silently failing (worker commented out, recipient hardcoded to dev Gmail). Every flow that depends on email is broken invisibly to users.
- **Global job approval notifies zero consultants** — when admin approves a job for all consultants, no notification is sent. Consultants must log in and browse to discover it.
- **No calendar booking at any flow transition** — after job creation, after bid submission, after bid acceptance — nothing prompts scheduling. Cameron called this out directly.
- **500-character description limit** — too small for EHS jobs that require specifying facility size, number of locations, number of employees, applicable standards, historic findings, etc. Consultants will not bid on underspecified jobs.
- **No proposal file attachment on bids** — the backend Bid model already has an `attachments` array with category support, but the frontend bid dialog provides no upload UI.
- **Consultant registration requires 9 steps including insurance cert uploads** — this is a hard blocker for signup conversion. No progressive disclosure or "save and continue later" path.
- **Client settings page is a "Coming Soon" placeholder** — the route `/client/settings` exists but renders nothing useful.
- **Admin dashboard is empty below stat cards** — no pending approval queue, no recent activity feed, no action items. Admin must navigate to each section manually to find work.
- **No bulk actions in admin** — can't approve multiple consultants or filter by status/date in the jobs or consultant lists.
- **Duplicate content bug on sign-in page** — the right panel has two identical "Secure & Reliable" items; one should be different (e.g. "Team Sync" shown as third item is correct but the second card duplicates the first label).
- **No SMS or push notification channel** — the platform has no Twilio integration and no push notification system, only in-app Socket.IO notifications and broken email.
- **Admin panel uses separate backend** — bypasses main API's validation, notifications, and audit trails when admin makes changes.

### From Stakeholder Interview
- The job creation form gives no guidance on what information consultants need to bid — clients write incomplete descriptions because they don't know what's required.
- The "200-page PDF form" feeling of consultant onboarding was a direct comparison Cameron made to old paper-based vetting processes.
- The entire platform lacks a public marketing site — the only entry point is a login page, which kills trust and SEO for new visitors.
- Email notifications arrive appearing to come from India (Indian timezone data dumps, no EHSCN branding in notification emails) — damages platform credibility.
- Admin receives a job-created email but must manually copy the applicant's email and schedule a call themselves — no in-platform scheduling or auto-routing.

---

## Key Pain Points from Stakeholders

**Cameron (owner/stakeholder):**
- "The interface when they go to sign up is just difficult to use... it's really time consuming" — referring to both client job creation and consultant registration
- "I want them to be able to book a calendar in real time... we're losing traction" — on the lack of scheduling integration after job or bid submission
- "I want there to be an ability to dive into that job more in depth... make edits and tweaks on the back side" — on admin job editing (note: the 8-tab editor already exists; Cameron may not know it's there)
- "We scored a 14% [on website readability/trust]... it's not a product problem, it's a brand voice, visibility, website problem" — on the lack of a public-facing marketing website
- "People don't want to take the time to fill out the form" — on both job creation and consultant registration friction

**Brandon (stakeholder):**
- "People actually responding and viewing the jobs that we get... are you going to bid on this?" — consultants are not discovering or responding to jobs; notification gap
- "I can't [submit a proposal] until I get back to my computer and send over a proposal... it doesn't necessarily easily convert into our proposal system" — on inability to attach custom proposal documents to bids

**Daniela (operations/admin):**
- "I received a copy of the email. I see the person, check if they apply or not, and then I have to copy their email and from my email directly, write to them and schedule a 30 minute call" — the entire post-submission workflow is manual, happening outside the platform
- "[The email] doesn't even have our logo" — EHSCN branding is absent from transactional emails, undermining platform trust
- The existing notification email is just a raw data dump — it doesn't tell the admin what action to take or route them back into the platform

**All stakeholders agreed on:**
- YellowBird (go-yellowbird.com) is the direct competitor and the UX benchmark to meet or exceed
- The highest priority is a professional marketing website before optimizing the job/bid flows
- AI-assisted job intake was identified by all three as the right solution direction for the form complexity problem
- The platform received a 14% trust/readability score in a product-market analysis despite 100+ companies expressing positive intent — the UI is the primary blocker to conversion
