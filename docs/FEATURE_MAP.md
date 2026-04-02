# EHSCN Platform — Feature Map & Build Roadmap

**Current state:** Phase 1 complete (5 marketing pages + auth shell + Supabase)
**Existing platform parity target:** ~40 hours across 4 sprints
**Actual pace:** ~5x faster than estimated (2hrs delivered 10hrs of scope in Phase 1)

---

## Route Map

### LIVE Pages (Phase 1 — Complete)

| Route | Page | Features |
|-------|------|----------|
| `/` | Homepage | Hero, services grid, stats, testimonials, comparison table, CTAs |
| `/resources` | FAQ & Resources | 19-question accordion across 5 categories |
| `/contact` | Contact Us | Full form → Supabase, contact info sidebar, business hours |
| `/how-it-works` | Platform Overview | 3-step process with visual mock cards, comparison table |
| `/blog` | Updates & Features | Timeline with release badges, newsletter signup |
| `/login` | Sign In | Email/password auth via Supabase |
| `/signup` | Register | Role selection (Client/Consultant), profile auto-creation |
| `/dashboard` | Welcome (placeholder) | Post-login landing, "coming soon" |

### Coming Soon — Marketing Pages (Content Only, No Backend)

These pages exist in the nav/footer but show "Coming Soon." They're marketing content pages that can be built from the wireframe HTML — no backend logic needed.

| Route | Page | Wireframe Source | Sprint |
|-------|------|-----------------|--------|
| `/about` | About Us | `variant-5/05-about.html` | 2A |
| `/consultants` | For Consultants / Join | `variant-5/08-become-consultant.html` | 2A |
| `/services` | All Services | `variant-5/02-services.html` | 2A |
| `/services/audits` | Safety Audits | `variant-5/11-service-detail-audits.html` | 2A |
| `/services/training` | Training | `variant-5/13-service-training.html` | 2A |
| `/services/policy` | Policy Development | `variant-5/14-service-policy-development.html` | 2A |
| `/services/consulting` | Consulting | `variant-5/15-service-consulting.html` | 2A |
| `/industries` | All Industries | `variant-5/04-industries.html` | 2B |
| `/industries/construction` | Construction | `variant-5/12-industry-construction.html` | 2B |
| `/industries/manufacturing` | Manufacturing | `variant-5/16-industry-manufacturing.html` | 2B |
| `/industries/logistics` | Logistics | `variant-5/17-industry-logistics.html` | 2B |
| `/industries/energy` | Energy | `variant-5/18-industry-energy.html` | 2B |
| `/industries/facilities` | Facilities & CRE | `variant-5/19-industry-facilities.html` | 2B |
| `/industries/insurance` | Insurance | `variant-5/20-industry-insurance.html` | 2B |
| `/industries/automotive` | Automotive | `variant-5/21-industry-automotive.html` | 2B |
| `/industries/ehs-compliance` | EHS Compliance | `variant-5/22-industry-ehs-compliance.html` | 2B |
| `/resources/case-studies` | Case Studies | `variant-5/09-case-studies.html` | 2C |
| `/resources/podcast` | Podcast | `variant-5/24-podcast.html` | 2C |
| `/resources/events` | Events | `variant-5/23-events.html` | 2C |
| `/careers` | Careers | `variant-5/38-careers.html` | 2D |
| `/referral` | Referral Program | `variant-5/10-referral-program.html` | 2D |
| `/terms` | Terms of Service | `variant-5/42-terms-of-service.html` | 2A |
| `/privacy` | Privacy Policy | `variant-5/43-privacy-policy.html` | 2A |

### Coming Soon — Platform Features (Backend + Frontend)

These are the core platform features from the existing EHSCN system that need to be rebuilt. Organized by sprint priority.

---

## Sprint 2A: Job Posting & Dashboards (~10 hrs)
*Goal: Clients can post jobs, everyone sees a role-based dashboard*

| Route | Feature | What It Does | Maps To (Old Platform) |
|-------|---------|-------------|----------------------|
| `/dashboard` | **Role-Based Dashboard** | Client: job status cards (Pending/Approved/In Progress/Completed/Closed) + stats. Consultant: available jobs feed + bid stats + earnings. Admin: user counts, job counts, weekly trend chart | Frontend: `/jobs` (client), `/` (consultant), Internal Dashboard (admin) |
| `/dashboard/jobs` | **My Jobs** (Client) | List/filter jobs by status, search, advanced filters (date, budget), pagination, inline actions | Frontend: `features/jobs/` |
| `/dashboard/jobs/new` | **Post a Job** | Multi-step form: title, scope of service, description, location (Mapbox), timeline, budget, insurance reqs, payment terms, file uploads | Frontend: `features/jobs/post-job/` |
| `/dashboard/jobs/[id]` | **Job Details** | Full job view, list of bids (anonymized), accept/reject bids, export PDF, extend deadline, close/revoke job | Frontend: `features/jobs/details/` |
| `/dashboard/jobs/chat-intake` | **AI Job Intake** | Claude-powered conversational job creation with tool calling — extracts form fields from natural language | Backend: `chat-intake.routes.js` |

**Database tables needed:**
```
jobs (id, client_id, title, scope, description, location, budget, 
      insurance_reqs, payment_terms, status, documents[], created_at)
```

---

## Sprint 2B: Bidding & Admin (~10 hrs)
*Goal: Consultants can bid on jobs, admin can approve everything*

| Route | Feature | What It Does | Maps To (Old Platform) |
|-------|---------|-------------|----------------------|
| `/dashboard/bids` | **My Bids** (Consultant) | List bids by status (Pending/Accepted/In Progress/Completed), earnings stats, success rate | Frontend: `features/jobs/bids/` |
| `/dashboard/bids/[id]` | **Bid Details** | Bid amount, timeline, agreement status, project status, actions (withdraw, accept agreement, mark complete) | Frontend: `features/jobs/bid-details/` |
| `/dashboard/discover` | **Job Discovery** (Consultant) | Browse available jobs with filters (keyword, budget range, deadline, location, scope, insurance) | Frontend: `features/home/` |
| `/dashboard/admin` | **Admin Dashboard** | User counts, job counts, consultant counts, weekly trends chart | Admin: Internal Dashboard |
| `/dashboard/admin/consultants` | **Consultant Approvals** | List all consultants, approve/deny/pend, edit 50+ profile fields, add notes | Admin: Approvals module |
| `/dashboard/admin/jobs` | **Job Management** | List all jobs, approve/reject, assign consultants, track transactions, manage files | Admin: Jobs module |
| `/dashboard/admin/clients` | **Client Management** | List clients, edit profiles, add notes, create accounts | Admin: Clients module |

**Database tables needed:**
```
bids (id, job_id, consultant_id, amount, status, start_date, 
      completion_date, agreement_status, project_status, created_at)
```

---

## Sprint 2C: Communication & Contracts (~10 hrs)
*Goal: Users can message each other, sign agreements, complete projects*

| Route | Feature | What It Does | Maps To (Old Platform) |
|-------|---------|-------------|----------------------|
| `/dashboard/messages` | **Real-Time Chat** | Conversation list, message thread, file sharing, read receipts, reply threading | Frontend: `features/messages/` + Backend Socket.IO |
| `/dashboard/messages/[id]` | **Conversation** | Full chat UI with file upload, infinite scroll history, typing indicators | Same |
| `/dashboard/agreements/[bidId]` | **Digital Agreement** | Terms display, signature pad (canvas), IP logging, acceptance flow | Frontend: `features/jobs/agreement/` |
| `/dashboard/jobs/[id]/complete` | **Project Completion** | Consultant submits deliverables, client verifies, reject/resubmit cycle, final confirmation | Frontend: completion dialogs |
| `/dashboard/jobs/[id]/rate` | **Rating** | 1-5 star rating with written feedback after project completion | Frontend: rating dialog |
| — | **Notifications** | In-app real-time alerts for all events (bids, approvals, messages, completions) via Supabase Realtime | Backend: notification.service.js + Socket.IO |

**Database tables needed:**
```
conversations (id, client_id, consultant_id, job_id, last_message_at)
messages (id, conversation_id, sender_id, type, content, file_data, 
          reply_to_id, read_by[], created_at)
notifications (id, recipient_id, event, title, message, read, created_at)
agreements (id, bid_id, status, signed_at, ip_address, signature_url)
ratings (id, job_id, rater_id, rated_id, score, feedback, created_at)
```

---

## Sprint 2D: Profiles, Email & Polish (~10 hrs)
*Goal: Full profiles, email notifications, production polish*

| Route | Feature | What It Does | Maps To (Old Platform) |
|-------|---------|-------------|----------------------|
| `/dashboard/profile` | **Consultant Profile** | Certifications, insurance details, expertise areas (15+), industries, languages, service locations, travel prefs, emergency contacts | Frontend: `features/users/consultant-profile/` |
| `/dashboard/profile` | **Client Profile** | Company info, job stats dashboard (total jobs, budget, completion rate), recent/active jobs | Frontend: `features/users/client-profile/` |
| `/dashboard/settings` | **User Settings** | Email update, password change, notification preferences, theme, account deletion | Frontend: `features/settings/` |
| `/dashboard/transactions` | **Transaction History** | Payment records, filtering by status/date, stats (total paid, received, pending) | Frontend: `features/transactions/` |
| — | **Email Notifications** | Transactional emails: welcome, bid received, bid accepted/rejected, agreement sent, project complete, password reset | Backend: email templates + Mailtrap/Resend |
| — | **File Upload System** | Chunked uploads with progress, document storage (Supabase Storage or S3) | Backend: upload.routes.js |
| — | **PDF Export** | Async job detail export with progress tracking | Backend: jobExport.worker.js |

**Database tables needed:**
```
consultant_profiles (id, user_id, certifications[], insurance{}, expertise[], 
                     industries[], languages[], locations[], travel_prefs)
transactions (id, job_id, client_id, amount, type, status, created_at)
```

---

## Feature-to-Route Summary (Send to Cameron)

| What Cameron Knows | Route in New Platform | Sprint | Status |
|--------------------|-----------------------|--------|--------|
| Homepage | `/` | 1 | ✅ Live |
| Resources / FAQ | `/resources` | 1 | ✅ Live |
| Contact page | `/contact` | 1 | ✅ Live |
| How it works | `/how-it-works` | 1 | ✅ Live |
| Blog / Updates | `/blog` | 1 | ✅ Live |
| Login / Signup | `/login`, `/signup` | 1 | ✅ Live |
| About, Services, Industries pages | `/about`, `/services/*`, `/industries/*` | 2A | Coming Soon |
| **Post a job** | `/dashboard/jobs/new` | **2A** | Planned |
| **AI job intake chatbot** | `/dashboard/jobs/chat-intake` | **2A** | Planned |
| **Client dashboard (my jobs)** | `/dashboard` + `/dashboard/jobs` | **2A** | Planned |
| **Consultant job discovery** | `/dashboard/discover` | **2B** | Planned |
| **Place bids on jobs** | `/dashboard/bids` | **2B** | Planned |
| **Admin approve consultants** | `/dashboard/admin/consultants` | **2B** | Planned |
| **Admin manage jobs** | `/dashboard/admin/jobs` | **2B** | Planned |
| **Real-time messaging** | `/dashboard/messages` | **2C** | Planned |
| **Digital agreement signing** | `/dashboard/agreements/[id]` | **2C** | Planned |
| **Project completion flow** | `/dashboard/jobs/[id]/complete` | **2C** | Planned |
| **Notifications** | In-app (all pages) | **2C** | Planned |
| **Consultant profile (certs, insurance)** | `/dashboard/profile` | **2D** | Planned |
| **Settings (password, email, prefs)** | `/dashboard/settings` | **2D** | Planned |
| **Transaction history** | `/dashboard/transactions` | **2D** | Planned |
| **Email notifications** | Background service | **2D** | Planned |

---

## Timeline Estimate (at Phase 1 pace)

| Sprint | Scope | Estimated | At 5x Pace |
|--------|-------|-----------|-----------|
| Phase 1 | Base website + auth | ~10 hrs | **2 hrs** ✅ |
| Sprint 2A | Jobs + dashboards | ~10 hrs | ~2-3 hrs |
| Sprint 2B | Bidding + admin | ~10 hrs | ~2-3 hrs |
| Sprint 2C | Chat + contracts | ~10 hrs | ~3-4 hrs |
| Sprint 2D | Profiles + email + polish | ~10 hrs | ~2-3 hrs |
| **Total to parity** | | **~40 hrs** | **~12-15 hrs actual** |
