# Consultant Profile Design

## Overview

Progressive LinkedIn-style consultant profile with admin approval gate before bidding. Consultants can sign up and build their profile incrementally. Once they meet the minimum threshold (name + location + expertise + at least one cert or insurance record), they can submit for admin review. Admins approve or reject with a reason. Only approved consultants can bid on jobs.

## User Flow

```
Sign up (role=consultant)
  → /dashboard/profile (incomplete state)
  → Fill sections progressively
  → Minimum threshold met → "Submit for Review" button appears
  → Submit → status = pending
  → Admin reviews at /dashboard/admin/consultants
  → Approved → consultant can bid
  → Rejected → consultant sees reason, fixes, resubmits
```

## Data Model

### `consultant_profiles` table
One row per consultant. Created automatically on first profile visit.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid (PK, FK → profiles.id) | |
| `approval_status` | enum | `not_submitted`, `pending`, `approved`, `rejected` |
| `rejection_reason` | text | nullable, set by admin on reject |
| `admin_notes` | text | nullable, admin-only internal notes |
| `submitted_at` | timestamptz | nullable |
| `approved_at` | timestamptz | nullable |
| `rejected_at` | timestamptz | nullable |
| `years_of_experience` | int | nullable |
| `education` | text | nullable |
| `bio` | text | nullable, max 1000 chars |
| `willing_to_travel` | bool | default false |
| `travel_distance_miles` | int | nullable |
| `languages` | text[] | default `{}` |
| `industries_served` | text[] | default `{}` |
| `service_locations` | text[] | default `{}` |
| `profile_photo_url` | text | nullable |
| `exp_osha_1910` | bool | default false |
| `exp_osha_1926` | bool | default false |
| `exp_osha_1917` | bool | default false |
| `exp_iso_14001` | bool | default false |
| `exp_iso_45001` | bool | default false |
| `exp_psm` | bool | default false |
| `exp_industrial_hygiene` | bool | default false |
| `exp_ergonomics` | bool | default false |
| `exp_fire_protection` | bool | default false |
| `exp_hazmat` | bool | default false |
| `exp_environmental_permitting` | bool | default false |
| `exp_contractor_safety` | bool | default false |
| `exp_training` | bool | default false |
| `exp_incident_investigation` | bool | default false |
| `exp_compliance_assessment` | bool | default false |
| `exp_auditing` | bool | default false |
| `expertise_other` | text[] | default `{}` |
| `created_at` | timestamptz | default now() |
| `updated_at` | timestamptz | default now() |

### `consultant_certifications` table
Many per consultant.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid (PK) | |
| `consultant_id` | uuid (FK → consultant_profiles.id) | |
| `name` | text | required |
| `issuing_authority` | text | nullable |
| `issue_date` | date | nullable |
| `expiry_date` | date | nullable |
| `file_url` | text | nullable — Supabase Storage signed URL |
| `file_name` | text | nullable |
| `created_at` | timestamptz | default now() |

### `consultant_insurance` table
One row per consultant.

| Column | Type | Notes |
|---|---|---|
| `consultant_id` | uuid (PK, FK → consultant_profiles.id) | |
| `has_professional_liability` | bool | default false |
| `pl_provider` | text | nullable |
| `pl_policy_number` | text | nullable |
| `pl_coverage_amount` | int | nullable, in USD |
| `pl_certificate_url` | text | nullable |
| `pl_certificate_name` | text | nullable |
| `has_general_liability` | bool | default false |
| `gl_provider` | text | nullable |
| `gl_policy_number` | text | nullable |
| `gl_coverage_amount` | int | nullable, in USD |
| `gl_certificate_url` | text | nullable |
| `gl_certificate_name` | text | nullable |
| `has_workers_comp` | bool | default false |
| `updated_at` | timestamptz | default now() |

### Supabase Storage
- Bucket: `consultant-files` (private)
- Paths:
  - `{consultant_id}/avatar/{filename}`
  - `{consultant_id}/certifications/{filename}`
  - `{consultant_id}/insurance/{filename}`
- Files accessed via signed URLs (1-hour expiry)
- Bucket policy: consultants can upload/read their own path; admins can read all

### RLS Policies

**consultant_profiles:**
- SELECT: own row (consultant) OR admin
- INSERT: own row only, on signup
- UPDATE: own row for non-approval fields (consultant); any row for approval fields (admin only)

**consultant_certifications:**
- SELECT/INSERT/UPDATE/DELETE: own rows (consultant) OR admin read-only

**consultant_insurance:**
- SELECT/INSERT/UPDATE: own row (consultant) OR admin read-only

## Profile Sections

### 1. Basic Info
Fields: profile photo, full name (profiles.full_name), phone (profiles.phone), city/state, bio
Completion: required for submission — name + at least one location in service_locations

### 2. Professional
Fields: years of experience, education level, company/firm (profiles.company), languages spoken
Completion: optional, contributes to % but not required for submission

### 3. Expertise
Fields: 16 EHS checkboxes grouped by category + other chips
Groups:
- **Regulations**: OSHA 1910 General Industry, OSHA 1926 Construction, OSHA 1917 Maritime, ISO 14001, ISO 45001, PSM
- **Disciplines**: Industrial Hygiene, Ergonomics, Fire Protection, Hazardous Materials, Environmental Permitting
- **Services**: Contractor Safety, Training & Development, Incident Investigation, Compliance Assessment, Auditing
Completion: at least one expertise area required for submission

### 4. Industries Served
Fields: multi-select from Construction, Manufacturing, Logistics, Energy, Facilities, Insurance, Automotive, Healthcare, Mining, Government, Other
Completion: optional, contributes to %

### 5. Certifications
Fields: list of certs — name, issuing authority, issue date, expiry date, file upload
- Expiry within 90 days → amber warning
- Expired → red warning
Completion: at least one cert OR insurance record required for submission

### 6. Insurance
Fields: Professional Liability (toggle + provider/policy/coverage/certificate), General Liability (same), Workers Comp toggle
Completion: at least one insurance record (PL or GL with has_ = true) satisfies cert-or-insurance requirement

### 7. Service Area
Fields: service locations (multi-value text chips), willing to travel toggle + distance miles
Completion: optional, contributes to %

## Completion Calculation

```
sections = [
  { name: 'Basic Info',       weight: 20, complete: name && (city or state set on profile) },
  { name: 'Professional',     weight: 15, complete: years_of_experience || education },
  { name: 'Expertise',        weight: 25, complete: any exp_ flag true || expertise_other.length > 0 },
  { name: 'Industries',       weight: 10, complete: industries_served.length > 0 },
  { name: 'Certifications',   weight: 15, complete: certifications.length > 0 },
  { name: 'Insurance',        weight: 10, complete: has_professional_liability || has_general_liability },
  { name: 'Service Area',     weight: 5,  complete: service_locations.length > 0 },
]
percentage = sum(complete sections' weights)
```

**Submission threshold:** Basic Info complete + Expertise complete + (Certifications OR Insurance complete)

## Approval Status Banner

Shown at top of `/dashboard/profile` for consultants:

| Status | Color | Message |
|---|---|---|
| `not_submitted` | amber | "Complete your profile to unlock job bidding. [N] sections remaining." |
| `pending` | blue | "Your profile is under review. We'll notify you once approved." |
| `rejected` | red | "Your application needs updates: {rejection_reason}" + Resubmit button |
| `approved` | green | "Approved — you can browse and bid on jobs." |

Bidding gate: `submitBid` server action checks `approval_status = 'approved'` and throws if not.

## Admin Workflow

### `/dashboard/admin/consultants` (tabbed)
Tabs: Pending | Approved | Rejected
- **Pending tab**: sorted by `submitted_at` ASC (oldest first). Shows name, location, submitted date, expertise chips, cert count, insurance flag.
- **Approved/Rejected tabs**: searchable by name or email.

### `/dashboard/admin/consultants/[id]`
Full read-only profile view with:
- All sections rendered (same components as consultant view, no edit)
- Downloadable links for cert and insurance files
- Internal notes textarea (admin-only, saves to `admin_notes`)
- **Approve** button → sets status=approved, approved_at=now(), triggers notification
- **Reject** button → requires typed rejection reason → sets status=rejected, rejection_reason, rejected_at=now(), triggers notification

Re-submission resets status to `pending` and clears `rejection_reason`. Admin sees the profile again in the Pending tab.

## Pages & Components

### Pages
```
src/app/(dashboard)/dashboard/profile/page.tsx
src/app/(dashboard)/dashboard/profile/edit/basic/page.tsx
src/app/(dashboard)/dashboard/profile/edit/professional/page.tsx
src/app/(dashboard)/dashboard/profile/edit/expertise/page.tsx
src/app/(dashboard)/dashboard/profile/edit/certifications/page.tsx
src/app/(dashboard)/dashboard/profile/edit/insurance/page.tsx
src/app/(dashboard)/dashboard/profile/edit/service-area/page.tsx
src/app/(dashboard)/dashboard/admin/consultants/page.tsx
src/app/(dashboard)/dashboard/admin/consultants/[id]/page.tsx
```

### Components
```
src/components/profile/approval-status-banner.tsx
src/components/profile/profile-completion-bar.tsx
src/components/profile/profile-section.tsx
src/components/profile/expertise-checkboxes.tsx
src/components/profile/industries-multi-select.tsx
src/components/profile/certification-card.tsx
src/components/profile/certification-form.tsx
src/components/profile/insurance-form.tsx
src/components/profile/file-upload.tsx
src/components/admin/consultant-card.tsx
src/components/admin/consultant-detail.tsx
```

### Lib
```
src/lib/profile/queries.ts       — getConsultantProfile, getCertifications, getInsurance
src/lib/profile/actions.ts       — upsertProfile, addCertification, deleteCertification, upsertInsurance, submitForReview, resubmitForReview
src/lib/profile/types.ts         — ConsultantProfile, Certification, Insurance, ApprovalStatus
src/lib/admin/queries.ts         — getConsultantsByStatus, getConsultantDetail
src/lib/admin/actions.ts         — approveConsultant, rejectConsultant, saveAdminNotes
```

## Bidding Gate

`src/actions/bids.ts` — `submitBid()` adds a check before inserting:
```ts
const { data: profile } = await supabase
  .from('consultant_profiles')
  .select('approval_status')
  .eq('id', user.id)
  .single();
if (profile?.approval_status !== 'approved') {
  return { success: false, error: 'Your profile must be approved before bidding.' };
}
```

The discover page and job detail show an `ApprovalStatusBanner` for unapproved consultants in place of the bid form.

## Migration

One new migration file covering:
- `consultant_profiles` table + enum type
- `consultant_certifications` table
- `consultant_insurance` table
- RLS policies for all three tables
- `updated_at` trigger on `consultant_profiles`
- Supabase Storage bucket `consultant-files` with policies
