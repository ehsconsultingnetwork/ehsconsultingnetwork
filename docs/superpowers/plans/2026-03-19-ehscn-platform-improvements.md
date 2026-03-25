# EHSCN Platform Improvements — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build working demo prototypes of 4 platform improvements (calendar booking, simplified job form, AI chatbot intake, admin job editor) for stakeholder review.

**Architecture:** Four independent feature groups across three repos (Frontend, Backend, Admin). Each can be built and demonstrated independently. The AI chatbot requires a new backend endpoint and Anthropic SDK dependency. All other changes are frontend-only or layout refactors.

**Tech Stack:** Angular 20 (standalone components, signals), Express 5, MongoDB/Mongoose, Anthropic SDK (Claude API with tool use), Tailwind CSS, Angular Material

**Spec:** `docs/superpowers/specs/2026-03-19-ehscn-platform-improvements-design.md`

---

## File Structure

### Frontend (`/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/`)

**New files:**
- `shared/booking-button/booking-button.ts` — Reusable Reclaim.ai booking button component
- `features/jobs/job-entry-choice/job-entry-choice.ts` — Choice screen: form vs AI chatbot
- `features/jobs/chat-intake/chat-intake.ts` — AI chatbot interface component
- `features/jobs/chat-intake/chat-intake.service.ts` — Service for chat-intake API calls
- `features/jobs/chat-intake/form-preview.ts` — Live form preview panel sub-component

**Modified files:**
- `environments/environment.ts` — Add `reclaimBookingUrl`
- `environments/environment.development.ts` — Add `reclaimBookingUrl`, `chatIntakeEnabled`
- `app.routes.ts` — Add routes for job-entry-choice and chat-intake
- `features/jobs/jobs-add-dialog/jobs-add-dialog.ts` — Refactor 4-step wizard to 2-step form + add BookingButton to success state
- `features/jobs/job.routes.ts` — Add chat-intake and entry-choice routes
- `core/models/job.model.ts` — No changes needed (CreateJobRequest fields already optional in interface)

### Backend (`/Users/damonbodine/EHSCN-Backend/PTS_EHSCN_BackEnd/src/`)

**New files:**
- `config/anthropic.js` — Anthropic SDK client initialization
- `routes/chat-intake.routes.js` — Chat intake endpoint
- `controllers/chat-intake.controller.js` — Request handling
- `services/chat-intake.service.js` — Claude API integration with tool definitions

**Modified files:**
- `routes/index.js` — Register chat-intake route
- `../package.json` — Add `@anthropic-ai/sdk` dependency

### Admin (`/Users/damonbodine/EHSCN -Admin/ehs_admin/src/`)

**Modified files:**
- `features/jobs/jobsEdit/jobsEdit.component.ts` — Refactor tabs to scrollable single-form layout
- `features/jobs/jobsEdit/jobsEdit.component.html` — New template with sections + sidebar

---

## Task Group A: Calendar Booking (Reclaim.ai Embed)

**Dependencies:** None — can be built first
**Repos touched:** Frontend, Admin

### Task A1: Add Reclaim URL to environment config

**Files:**
- Modify: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/environments/environment.ts`
- Modify: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/environments/environment.development.ts`

- [ ] **Step 1: Read current environment files**

Read both environment files to understand the current structure.

- [ ] **Step 2: Add reclaimBookingUrl to both environment files**

Add to `environment.ts`:
```typescript
reclaimBookingUrl: 'https://app.reclaim.ai/m/ehscn/discovery-call',
```

Add to `environment.development.ts`:
```typescript
reclaimBookingUrl: 'https://app.reclaim.ai/m/ehscn/discovery-call',
```

Use the same URL for both environments. The actual Reclaim link will be confirmed with the stakeholders — this is a sensible default that can be swapped via config.

- [ ] **Step 3: Commit**

```bash
git add src/environments/
git commit -m "feat: add Reclaim.ai booking URL to environment config"
```

### Task A2: Create BookingButton standalone component

**Files:**
- Create: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/shared/booking-button/booking-button.ts`

- [ ] **Step 1: Create the BookingButton component**

This is a standalone Angular component that renders a styled button and opens the Reclaim booking link in a new tab with context params.

```typescript
import { Component, input } from '@angular/core';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-booking-button',
  standalone: true,
  template: `
    <button
      (click)="openBooking()"
      class="booking-btn flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors duration-200 shadow-md hover:shadow-lg"
    >
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd" />
      </svg>
      Book a Discovery Call
    </button>
  `,
})
export class BookingButtonComponent {
  userName = input<string>('');
  userEmail = input<string>('');
  context = input<string>('');

  openBooking() {
    const params = new URLSearchParams();
    if (this.userName()) params.set('name', this.userName());
    if (this.userEmail()) params.set('email', this.userEmail());
    if (this.context()) params.set('context', this.context());

    const separator = environment.reclaimBookingUrl.includes('?') ? '&' : '?';
    const url = `${environment.reclaimBookingUrl}${separator}${params.toString()}`;
    window.open(url, '_blank', 'noopener');
  }
}
```

- [ ] **Step 2: Verify it compiles**

Run: `cd /Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd && npx ng build --configuration development 2>&1 | head -20`

Expected: Build succeeds (component is standalone, not yet used anywhere)

- [ ] **Step 3: Commit**

```bash
git add src/app/shared/booking-button/
git commit -m "feat: create reusable BookingButton component for Reclaim.ai"
```

### Task A3: Integrate BookingButton into job submission success

**Files:**
- Modify: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/features/jobs/jobs-add-dialog/jobs-add-dialog.ts`

- [ ] **Step 1: Read the full jobs-add-dialog component**

Read the entire file to understand the current success state / post-submission UI.

- [ ] **Step 2: Import and add BookingButton to the success state**

Add `BookingButtonComponent` to the imports array of the component decorator. Find the success/confirmation state in the template (shown after job creation succeeds) and add:

```html
<app-booking-button
  [userName]="currentUser?.firstName + ' ' + currentUser?.lastName"
  [userEmail]="currentUser?.email"
  [context]="jobForm.get('projectTitle')?.value"
/>
```

Add appropriate surrounding text like "Want to discuss your project? Book a call with our team."

- [ ] **Step 3: Build and verify**

Run: `cd /Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd && npx ng build --configuration development 2>&1 | tail -5`

- [ ] **Step 4: Commit**

```bash
git add src/app/features/jobs/jobs-add-dialog/
git commit -m "feat: add booking button to job submission success screen"
```

### Task A4: Add BookingButton to admin job editor

**Files:**
- Modify: `/Users/damonbodine/EHSCN -Admin/ehs_admin/src/features/jobs/jobsEdit/jobsEdit.component.ts`

- [ ] **Step 1: Read the admin jobsEdit component**

Read the full component to understand the template structure and where to add the button.

- [ ] **Step 2: Create BookingButton in admin repo**

The admin app is a separate Angular project. Create the same `BookingButtonComponent` at:
`/Users/damonbodine/EHSCN -Admin/ehs_admin/src/shared/booking-button/booking-button.ts`

Update the admin environment files to include `reclaimBookingUrl`.

- [ ] **Step 3: Add BookingButton to the jobsEdit template**

Import `BookingButtonComponent` and add it near the top of the job editor dialog, next to existing action buttons. Pass the client name and job title as context.

- [ ] **Step 4: Build and verify**

Run: `cd "/Users/damonbodine/EHSCN -Admin/ehs_admin" && npx ng build --configuration development 2>&1 | tail -5`

- [ ] **Step 5: Commit**

```bash
git add src/shared/booking-button/ src/features/jobs/jobsEdit/ src/environments/
git commit -m "feat: add booking button to admin job editor"
```

### Task A5: Integrate BookingButton into bid acceptance and client registration

**Files:**
- Modify: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/features/jobs/job-details/job-details.ts`
- Modify: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/features/auth/client-register/client-register.ts`

- [ ] **Step 1: Read job-details component**

Read the full `job-details.ts` to find where bid acceptance is handled (likely a success state or confirmation message after accepting a bid).

- [ ] **Step 2: Add BookingButton to bid acceptance flow**

Import `BookingButtonComponent` and add it to the bid acceptance confirmation UI. Pass the consultant name and job title as context.

- [ ] **Step 3: Read client-register component**

Read `client-register.ts` to find the registration success/confirmation state.

- [ ] **Step 4: Add BookingButton to client registration confirmation**

Import `BookingButtonComponent` and add it to the post-registration success screen. Pass the new client's name and email.

- [ ] **Step 5: Build and verify**

Run: `cd /Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd && npx ng build --configuration development 2>&1 | tail -5`

- [ ] **Step 6: Commit**

```bash
git add src/app/features/jobs/job-details/ src/app/features/auth/client-register/
git commit -m "feat: add booking button to bid acceptance and client registration"
```

### Task A6: Add BookingButton to admin approvals editor

**Files:**
- Modify: `/Users/damonbodine/EHSCN -Admin/ehs_admin/src/features/approvals/approvalsEdit/`

- [ ] **Step 1: Read the approvalsEdit component**

Read the full component to understand the template and where to place the button.

- [ ] **Step 2: Add BookingButton to the approvals editor**

Import `BookingButtonComponent` (already created in admin repo from Task A4) and add it to the consultant approval editor. Pass the consultant name and email as context.

- [ ] **Step 3: Build and verify**

Run: `cd "/Users/damonbodine/EHSCN -Admin/ehs_admin" && npx ng build --configuration development 2>&1 | tail -5`

- [ ] **Step 4: Commit**

```bash
git add src/features/approvals/approvalsEdit/
git commit -m "feat: add booking button to admin consultant approvals editor"
```

---

## Task Group B: Simplified Job Submission Form

**Dependencies:** Task A2 (BookingButton component — used in success screen)
**Repos touched:** Frontend only

### Task B1: Refactor jobs-add-dialog from 4-step to 2-step form

**Files:**
- Modify: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/features/jobs/jobs-add-dialog/jobs-add-dialog.ts`

- [ ] **Step 1: Read the full jobs-add-dialog component**

Read the entire file (likely 500+ lines). Understand all 4 steps, form controls, validators, and submission logic.

- [ ] **Step 2: Restructure the form into 2 steps**

**Step 1 (Essentials):** Keep these form controls as required:
- `projectTitle` (existing)
- `scopeOfService` (existing — chip multi-select)
- `workDescription` (existing — textarea)
- `projectLocation` (existing — Mapbox autocomplete)
- `startDate` (existing — date picker)
- `jobDescriptionFiles` (existing — file upload, keep optional)

**Step 2 (Optional Details):** Move these controls into accordion sections, remove required validators:
- Budget section: `budget` (remove required)
- Insurance section: `insuranceRequired`, all coverage fields (remove required)
- Payment section: `paymentTerms`, `paymentMethod` (remove required)
- Deadline section: `proposalDeadline` (default to 14 days from now, remove required)
- Contractors section: `excludedContractors`, `budgetCommitment` (already optional)

Key changes to the component class:
- Remove required validators from Step 2 fields
- Set `proposalDeadline` default value: `new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)`
- Add a `submitFromStep1()` method that skips Step 2 and calls the existing `onSubmit()`
- Keep `onSubmit()` unchanged — it already handles optional fields

- [ ] **Step 3: Update the template to 2-step layout**

Replace the 4-step `<mat-stepper>` with a 2-step stepper.

**Step 1 template:** Keep existing form fields for the 5 essentials. Add a "Skip details & submit" link below the "Continue" button.

**Step 2 template:** Wrap each section in a `<mat-expansion-panel>`:
```html
<mat-accordion multi>
  <mat-expansion-panel>
    <mat-expansion-panel-header>
      <mat-panel-title>Budget & Payment</mat-panel-title>
    </mat-expansion-panel-header>
    <!-- existing budget/payment form fields -->
  </mat-expansion-panel>
  <!-- ... more panels for insurance, deadline, contractors -->
</mat-accordion>
```

Add a green info banner above the accordion:
```html
<div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 mb-4 text-sm text-green-700 dark:text-green-300">
  Your job will be posted with what you've entered. Add more details below to get better-matched proposals.
</div>
```

**Success state:** Add `<app-booking-button>` with context (from Task A2).

- [ ] **Step 4: Add MatExpansionModule to component imports**

Add `MatExpansionModule` to the `imports` array in the component decorator if not already present.

- [ ] **Step 5: Build and verify**

Run: `cd /Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd && npx ng build --configuration development 2>&1 | tail -10`

- [ ] **Step 6: Manual smoke test**

Run: `cd /Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd && npx ng serve --port 4200`

Navigate to the job creation flow. Verify:
- Step 1 shows 5 fields + file upload
- "Skip details & submit" link works
- Step 2 shows accordion sections
- Accordion panels expand/collapse properly
- Submit works from both Step 1 and Step 2
- Success screen shows BookingButton

- [ ] **Step 7: Commit**

```bash
git add src/app/features/jobs/jobs-add-dialog/
git commit -m "feat: simplify job form from 4 steps to 2 with progressive disclosure"
```

---

## Task Group C: AI Chatbot Job Intake

**Dependencies:** None (independent backend + frontend work)
**Repos touched:** Backend, Frontend

### Task C1: Install Anthropic SDK and create config

**Files:**
- Modify: `/Users/damonbodine/EHSCN-Backend/PTS_EHSCN_BackEnd/package.json`
- Create: `/Users/damonbodine/EHSCN-Backend/PTS_EHSCN_BackEnd/src/config/anthropic.js`

- [ ] **Step 1: Install Anthropic SDK**

Run: `cd /Users/damonbodine/EHSCN-Backend/PTS_EHSCN_BackEnd && npm install @anthropic-ai/sdk`

- [ ] **Step 2: Create Anthropic client config**

```javascript
// src/config/anthropic.js
const Anthropic = require("@anthropic-ai/sdk");

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

module.exports = anthropic;
```

- [ ] **Step 3: Add ANTHROPIC_API_KEY to .env**

Add to the `.env` file:
```
ANTHROPIC_API_KEY=your-api-key-here
```

Also add to the env config (`src/config/env.js`) if it validates env vars.

- [ ] **Step 4: Commit**

Note: Do NOT commit `.env` — it contains secrets and should already be in `.gitignore`. Only document the required env var.

```bash
git add package.json package-lock.json src/config/anthropic.js
git commit -m "feat: add Anthropic SDK for AI chatbot integration"
```

### Task C2: Create chat-intake service with Claude tool use

**Files:**
- Create: `/Users/damonbodine/EHSCN-Backend/PTS_EHSCN_BackEnd/src/services/chat-intake.service.js`

- [ ] **Step 1: Read the Job model to get exact field names**

Read `/Users/damonbodine/EHSCN-Backend/PTS_EHSCN_BackEnd/src/models/Job.js` to get the exact field names and types for the tool definition schema.

- [ ] **Step 2: Create the chat-intake service**

```javascript
// src/services/chat-intake.service.js
const anthropic = require("../config/anthropic");

const SYSTEM_PROMPT = `You are an EHS (Environmental Health & Safety) project intake assistant for the EHS Consulting Network. Your job is to interview clients about their project needs and extract structured information to populate a job posting form.

You are friendly, professional, and knowledgeable about EHS services including:
- Safety audits and inspections
- OSHA compliance (1910, 1926, 1917)
- Industrial hygiene (noise, air quality, chemical exposure)
- Environmental compliance (ISO 14001)
- Safety training programs
- Fire protection and hazardous materials
- Ergonomic assessments

Ask ONE question at a time. Start by asking what kind of EHS work they need. Then ask about location, facility details, timeline, and budget. Keep questions conversational and brief.

After each user message, call update_job_fields with any information you can extract. Then call ask_followup with your next question.

When you have enough information for a basic job posting (at minimum: a description of the work, location, and rough timeline), call ask_followup with isComplete: true and a summary message asking the user to review.`;

const TOOLS = [
  {
    name: "update_job_fields",
    description:
      "Update the job form fields with information extracted from the conversation. Call this every time the user provides relevant information. You can update one or more fields at a time.",
    input_schema: {
      type: "object",
      properties: {
        projectTitle: {
          type: "string",
          description: "A descriptive title for the project",
        },
        scopeOfService: {
          type: "array",
          items: {
            type: "string",
            enum: [
              "Audit",
              "Compliance Assessment",
              "Inspection",
              "Training",
              "Other",
            ],
          },
          description: "Types of EHS services needed",
        },
        workDescription: {
          type: "string",
          description:
            "Detailed description of the work needed, enriched from conversation context",
        },
        projectLocation: {
          type: "string",
          description: "City, State format",
        },
        startDate: {
          type: "string",
          description: "Desired start date in YYYY-MM-DD format",
        },
        budget: {
          type: "number",
          description: "Budget amount in USD",
        },
        category: {
          type: "string",
          enum: [
            "environmental",
            "safety",
            "compliance",
            "training",
            "inspection",
            "other",
          ],
          description: "Job category",
        },
        urgency: {
          type: "string",
          enum: ["low", "medium", "high"],
          description: "How urgent is the project",
        },
      },
    },
  },
  {
    name: "ask_followup",
    description:
      "Ask the user a follow-up question. Include quick option chips when there are common predefined answers.",
    input_schema: {
      type: "object",
      properties: {
        question: {
          type: "string",
          description: "The question to ask the user",
        },
        quickOptions: {
          type: "array",
          items: { type: "string" },
          description:
            "Optional quick-select options the user can click instead of typing",
        },
        isComplete: {
          type: "boolean",
          description:
            "Set to true when enough information has been gathered for a basic job posting",
        },
      },
      required: ["question"],
    },
  },
];

async function processMessage(messages, currentFields) {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    tools: TOOLS,
    messages: messages,
  });

  let updatedFields = { ...currentFields };
  let reply = "";
  let quickOptions = [];
  let isComplete = false;

  for (const block of response.content) {
    if (block.type === "tool_use") {
      if (block.name === "update_job_fields") {
        updatedFields = { ...updatedFields, ...block.input };
      } else if (block.name === "ask_followup") {
        reply = block.input.question;
        quickOptions = block.input.quickOptions || [];
        isComplete = block.input.isComplete || false;
      }
    } else if (block.type === "text" && !reply) {
      reply = block.text;
    }
  }

  return {
    reply,
    quickOptions,
    updatedFields,
    isComplete,
  };
}

module.exports = { processMessage };
```

- [ ] **Step 3: Commit**

```bash
git add src/services/chat-intake.service.js
git commit -m "feat: create chat-intake service with Claude tool use"
```

### Task C3: Create chat-intake route and controller

**Files:**
- Create: `/Users/damonbodine/EHSCN-Backend/PTS_EHSCN_BackEnd/src/routes/chat-intake.routes.js`
- Create: `/Users/damonbodine/EHSCN-Backend/PTS_EHSCN_BackEnd/src/controllers/chat-intake.controller.js`
- Modify: `/Users/damonbodine/EHSCN-Backend/PTS_EHSCN_BackEnd/src/routes/index.js`

- [ ] **Step 1: Read existing route and controller patterns**

Read `src/routes/job.routes.js` and `src/controllers/job.controller.js` (first 50 lines each) to understand the project's existing patterns for routes and controllers.

- [ ] **Step 2: Create the controller**

```javascript
// src/controllers/chat-intake.controller.js
const chatIntakeService = require("../services/chat-intake.service");

const processChat = async (req, res, next) => {
  try {
    const { messages, currentFields } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Messages array is required",
      });
    }

    const result = await chatIntakeService.processMessage(
      messages,
      currentFields || {}
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    if (error.status === 429) {
      return res.status(429).json({
        success: false,
        message:
          "AI service is temporarily busy. Please try again in a moment.",
      });
    }
    next(error);
  }
};

module.exports = { processChat };
```

- [ ] **Step 3: Create the route**

```javascript
// src/routes/chat-intake.routes.js
const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/auth.middleware");
const { processChat } = require("../controllers/chat-intake.controller");

router.post("/process", authMiddleware, processChat);

module.exports = router;
```

- [ ] **Step 4: Register the route in index.js**

Add to `/Users/damonbodine/EHSCN-Backend/PTS_EHSCN_BackEnd/src/routes/index.js`:

Add the require at the top:
```javascript
const chatIntakeRoute = require("./chat-intake.routes");
```

Add to the `routeList` array:
```javascript
{ path: "/chat-intake", route: chatIntakeRoute },
```

- [ ] **Step 5: Test the endpoint**

Start the backend server:
Run: `cd /Users/damonbodine/EHSCN-Backend/PTS_EHSCN_BackEnd && node app.js`

Test with curl (will need auth token, but at least verify the route registers without errors).

- [ ] **Step 6: Commit**

```bash
git add src/routes/chat-intake.routes.js src/controllers/chat-intake.controller.js src/routes/index.js
git commit -m "feat: add chat-intake API endpoint"
```

### Task C4: Create Angular chat-intake service

**Files:**
- Create: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/features/jobs/chat-intake/chat-intake.service.ts`

- [ ] **Step 1: Read the existing ApiService to understand the HTTP pattern**

Read `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/core/services/api.service.ts` to understand how HTTP calls are made.

- [ ] **Step 2: Create the chat-intake service**

```typescript
import { Injectable, inject } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatIntakeResponse {
  reply: string;
  quickOptions: string[];
  updatedFields: Partial<JobFields>;
  isComplete: boolean;
}

export interface JobFields {
  projectTitle: string;
  scopeOfService: string[];
  workDescription: string;
  projectLocation: string;
  startDate: string;
  budget: number;
  category: string;
  urgency: string;
}

@Injectable({ providedIn: 'root' })
export class ChatIntakeService {
  private api = inject(ApiService);

  processMessage(
    messages: ChatMessage[],
    currentFields: Partial<JobFields>
  ): Observable<ChatIntakeResponse> {
    return this.api
      .post<{ success: boolean; data: ChatIntakeResponse }>(
        'chat-intake/process',
        { messages, currentFields }
      )
      .pipe(map((res) => res.data));
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/features/jobs/chat-intake/chat-intake.service.ts
git commit -m "feat: create Angular service for chat-intake API"
```

### Task C5: Create the form preview sub-component

**Files:**
- Create: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/features/jobs/chat-intake/form-preview.ts`

- [ ] **Step 1: Create the form preview component**

This component receives the current extracted fields as input and renders them with status indicators (filled, waiting, not yet asked).

```typescript
import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import type { JobFields } from './chat-intake.service';

interface FieldDisplay {
  label: string;
  key: keyof JobFields;
  value: string | undefined;
}

@Component({
  selector: 'app-form-preview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-gray-900 rounded-xl p-6 h-full">
      <h3 class="text-sm text-gray-400 mb-4">Form auto-populates from your conversation</h3>

      @for (field of fieldDisplays(); track field.key) {
        <div class="mb-3">
          <div class="text-xs font-medium mb-1"
               [class]="field.value ? 'text-green-400' : 'text-gray-500'">
            {{ field.value ? '✓' : '○' }} {{ field.label }}
          </div>
          <div class="px-3 py-2 rounded-md text-sm"
               [class]="field.value
                 ? 'bg-green-900/20 border border-green-800 text-gray-200'
                 : 'bg-gray-800/50 border border-dashed border-gray-700 text-gray-500'">
            {{ field.value || 'Not yet asked' }}
          </div>
        </div>
      }

      <div class="mt-6 bg-gray-800 rounded-lg p-3">
        <div class="flex justify-between text-xs mb-2">
          <span class="text-gray-400">Completion</span>
          <span class="text-green-400">{{ filledCount() }} of {{ totalFields() }}</span>
        </div>
        <div class="h-1.5 bg-gray-700 rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-green-500 to-blue-500 rounded-full transition-all duration-500"
               [style.width.%]="progressPercent()"></div>
        </div>
      </div>
    </div>
  `,
})
export class FormPreviewComponent {
  fields = input<Partial<JobFields>>({});

  private fieldDefinitions: { label: string; key: keyof JobFields }[] = [
    { label: 'Project Title', key: 'projectTitle' },
    { label: 'Scope of Service', key: 'scopeOfService' },
    { label: 'Description', key: 'workDescription' },
    { label: 'Location', key: 'projectLocation' },
    { label: 'Start Date', key: 'startDate' },
    { label: 'Budget', key: 'budget' },
    { label: 'Category', key: 'category' },
  ];

  totalFields = computed(() => this.fieldDefinitions.length);

  fieldDisplays = computed<FieldDisplay[]>(() => {
    const current = this.fields();
    return this.fieldDefinitions.map((def) => {
      const raw = current[def.key];
      let value: string | undefined;
      if (Array.isArray(raw)) {
        value = raw.length > 0 ? raw.join(', ') : undefined;
      } else if (raw !== undefined && raw !== null && raw !== '') {
        value = String(raw);
      }
      return { ...def, value };
    });
  });

  filledCount = computed(
    () => this.fieldDisplays().filter((f) => f.value).length
  );

  progressPercent = computed(
    () => (this.filledCount() / this.totalFields()) * 100
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/features/jobs/chat-intake/form-preview.ts
git commit -m "feat: create form preview panel for chat intake"
```

### Task C6: Create the main chat-intake component

**Files:**
- Create: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/features/jobs/chat-intake/chat-intake.ts`

- [ ] **Step 1: Create the chat-intake component**

This is the main component with the chat interface on the left and form preview on the right. Uses Angular signals for state management.

The component should:
- Initialize with a greeting message from the AI assistant
- Send user messages to the backend via `ChatIntakeService`
- Display AI responses with optional quick-select chips
- Update the form preview in real time as fields are extracted
- Show a loading indicator while waiting for AI responses
- Handle errors with a retry option and "switch to form" fallback
- When `isComplete` is true, show a "Review & Submit" button
- On submit, navigate to the existing job creation flow with pre-filled data, or call `POST /jobs/save` directly

Template structure:
```html
<div class="flex h-full gap-4">
  <!-- Left: Chat panel -->
  <div class="flex-1 flex flex-col bg-gray-950 rounded-xl overflow-hidden">
    <!-- Header -->
    <div class="p-3 border-b border-gray-800 flex items-center gap-3">
      <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm">🤖</div>
      <div>
        <div class="font-semibold text-sm">EHS Project Assistant</div>
        <div class="text-xs text-green-400">● Online</div>
      </div>
    </div>

    <!-- Messages -->
    <div class="flex-1 overflow-y-auto p-4 space-y-3">
      <!-- Message rendering with @for loop -->
    </div>

    <!-- Quick options chips -->
    <!-- Input bar -->
  </div>

  <!-- Right: Form preview -->
  <div class="w-80 flex-shrink-0">
    <app-form-preview [fields]="currentFields()" />
  </div>
</div>
```

Key signals:
```typescript
messages = signal<DisplayMessage[]>([initialGreeting]);
currentFields = signal<Partial<JobFields>>({});
isLoading = signal(false);
isComplete = signal(false);
```

- [ ] **Step 2: Wire up the message sending logic**

```typescript
async sendMessage(content: string) {
  // Add user message to display
  this.messages.update(msgs => [...msgs, { role: 'user', content }]);
  this.isLoading.set(true);

  // Build API messages (role/content pairs for Claude)
  const apiMessages = this.messages()
    .filter(m => m.role === 'user' || m.role === 'assistant')
    .map(m => ({ role: m.role, content: m.content }));

  this.chatIntakeService
    .processMessage(apiMessages, this.currentFields())
    .subscribe({
      next: (response) => {
        this.messages.update(msgs => [...msgs, {
          role: 'assistant',
          content: response.reply,
          quickOptions: response.quickOptions,
        }]);
        this.currentFields.set(response.updatedFields);
        this.isComplete.set(response.isComplete);
        this.isLoading.set(false);
      },
      error: () => {
        this.messages.update(msgs => [...msgs, {
          role: 'assistant',
          content: 'Sorry, I\'m having trouble right now. Click to retry or switch to the form.',
          isError: true,
        }]);
        this.isLoading.set(false);
      },
    });
}
```

- [ ] **Step 3: Build and verify**

Run: `cd /Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd && npx ng build --configuration development 2>&1 | tail -10`

- [ ] **Step 4: Commit**

```bash
git add src/app/features/jobs/chat-intake/chat-intake.ts
git commit -m "feat: create AI chat intake component with live form preview"
```

### Task C7: Create job entry choice screen and wire up routes

**Files:**
- Create: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/features/jobs/job-entry-choice/job-entry-choice.ts`
- Modify: `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/features/jobs/job.routes.ts`

- [ ] **Step 1: Read the existing job routes**

Read `/Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd/src/app/features/jobs/job.routes.ts` to understand current route structure.

- [ ] **Step 2: Create the choice screen component**

A simple full-screen component with two cards: "Fill out form" and "Tell us what you need (AI assisted)".

```typescript
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { JobsAddDialogComponent } from '../jobs-add-dialog/jobs-add-dialog';

@Component({
  selector: 'app-job-entry-choice',
  standalone: true,
  imports: [MatDialogModule],
  template: `
    <div class="min-h-screen flex items-center justify-center p-8">
      <div class="max-w-2xl w-full">
        <h2 class="text-2xl font-bold text-center mb-2">Post a New Job</h2>
        <p class="text-gray-400 text-center mb-8">Choose how you'd like to get started</p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Form option -->
          <button (click)="openForm()"
                  class="p-8 rounded-2xl border border-gray-700 hover:border-blue-500 bg-gray-900 hover:bg-gray-800 transition-all duration-200 text-left group">
            <div class="text-3xl mb-4">📋</div>
            <h3 class="text-lg font-semibold mb-2 group-hover:text-blue-400">Fill out the form</h3>
            <p class="text-sm text-gray-400">Directly enter your project details step by step.</p>
          </button>

          <!-- AI option -->
          <button (click)="openChat()"
                  class="p-8 rounded-2xl border border-gray-700 hover:border-purple-500 bg-gray-900 hover:bg-gray-800 transition-all duration-200 text-left group">
            <div class="text-3xl mb-4">🤖</div>
            <h3 class="text-lg font-semibold mb-2 group-hover:text-purple-400">Tell us what you need</h3>
            <p class="text-sm text-gray-400">Describe your project and our AI assistant will help build your job posting.</p>
            <span class="inline-block mt-3 text-xs px-2 py-1 bg-purple-900/30 border border-purple-800 rounded-full text-purple-300">AI Assisted</span>
          </button>
        </div>
      </div>
    </div>
  `,
})
export class JobEntryChoiceComponent {
  constructor(private router: Router, private dialog: MatDialog) {}

  openForm() {
    this.dialog.open(JobsAddDialogComponent, {
      width: '900px',
      maxHeight: '90vh',
      disableClose: true,
    });
  }

  openChat() {
    this.router.navigate(['/jobs/chat-intake']);
  }
}
```

Note: Check how `JobsAddDialogComponent` is currently opened (it may be via `MatDialog` or via route). Match the existing pattern.

- [ ] **Step 3: Add routes for choice screen and chat-intake**

Add to `job.routes.ts`:
```typescript
{
  path: 'new',
  loadComponent: () => import('./job-entry-choice/job-entry-choice').then(m => m.JobEntryChoiceComponent),
},
{
  path: 'chat-intake',
  loadComponent: () => import('./chat-intake/chat-intake').then(m => m.ChatIntakeComponent),
},
```

- [ ] **Step 4: Update navigation to point to choice screen**

Find where the "Create Job" or "New Job" button currently triggers the dialog, and update it to navigate to `/jobs/new` instead.

- [ ] **Step 5: Build and verify**

Run: `cd /Users/damonbodine/EHSCN-Frontend/PTS_EHSCN_FrontEnd && npx ng build --configuration development 2>&1 | tail -10`

- [ ] **Step 6: Manual smoke test**

Run the dev server. Navigate to `/jobs/new`. Verify:
- Choice screen shows both options
- "Fill out form" opens the existing dialog (or simplified form from Task B1)
- "Tell us what you need" navigates to the chat interface
- Chat interface loads with greeting message
- Messages send and receive responses (requires backend running with valid Anthropic API key)

- [ ] **Step 7: Commit**

```bash
git add src/app/features/jobs/job-entry-choice/ src/app/features/jobs/chat-intake/ src/app/features/jobs/job.routes.ts
git commit -m "feat: add job entry choice screen and wire up chat-intake route"
```

---

## Task Group D: Admin Single-Form Job Editor

**Dependencies:** None — independent of other groups
**Repos touched:** Admin only

### Task D1: Refactor jobsEdit from tabs to scrollable single-form

**Files:**
- Modify: `/Users/damonbodine/EHSCN -Admin/ehs_admin/src/features/jobs/jobsEdit/jobsEdit.component.ts`
- Modify: `/Users/damonbodine/EHSCN -Admin/ehs_admin/src/features/jobs/jobsEdit/jobsEdit.component.html` (if separate template file exists)
- Create: `/Users/damonbodine/EHSCN -Admin/ehs_admin/src/features/jobs/job-editor-sidebar/job-editor-sidebar.ts` — extracted sidebar sub-component

- [ ] **Step 1: Read the full jobsEdit component**

Read the entire component file (TypeScript + template). Understand all tab contents, form bindings, and action handlers. Note whether the template is inline or in a separate HTML file.

- [ ] **Step 2: Understand the current tab structure**

Map each tab to its form fields:
- Tab 1: Form Information (client request data)
- Tab 2: Basic Information (title, location, scope, description, dates)
- Tab 3: Client Information (read-only)
- Tab 4: Consultants (search/assign)
- Tab 5: Transactions (CRUD table)
- Tab 6: Budget & Insurance
- Tab 7: Payment & Contractors
- Tab 8: Files
- Tab 9: Status & System

- [ ] **Step 3: Create the sidebar as a separate sub-component**

Create `/Users/damonbodine/EHSCN -Admin/ehs_admin/src/features/jobs/job-editor-sidebar/job-editor-sidebar.ts`:

```typescript
import { Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface SidebarSection {
  id: string;
  label: string;
}

@Component({
  selector: 'app-job-editor-sidebar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="w-52 border-r border-gray-700 p-4 sticky top-0 self-start flex-shrink-0 overflow-y-auto max-h-screen">
      <div class="text-xs text-gray-500 uppercase tracking-wider mb-3">Jump to</div>
      <ul class="space-y-1">
        @for (section of sections(); track section.id) {
          <li>
            <a (click)="sectionClicked.emit(section.id)"
               class="block px-3 py-1.5 text-sm rounded cursor-pointer"
               [class.bg-blue-900]="activeSection() === section.id"
               [class.text-blue-400]="activeSection() === section.id"
               [class.text-gray-400]="activeSection() !== section.id">
              {{ section.label }}
            </a>
          </li>
        }
      </ul>
      <div class="mt-6 pt-4 border-t border-gray-700">
        <div class="text-xs text-gray-500 mb-2">Job #{{ jobId() }}</div>
        <button (click)="save.emit()" class="w-full mb-2 px-4 py-2 bg-green-600 text-white rounded text-sm">Save Changes</button>
        <button (click)="approve.emit()" class="w-full px-4 py-2 border border-gray-600 text-gray-300 rounded text-sm">Approve Job</button>
      </div>
    </nav>
  `,
})
export class JobEditorSidebarComponent {
  sections = input<SidebarSection[]>([]);
  activeSection = input<string>('');
  jobId = input<string>('');
  sectionClicked = output<string>();
  save = output<void>();
  approve = output<void>();
}
```

- [ ] **Step 4: Replace tab layout with scrollable sections in jobsEdit**

Replace `<mat-tab-group>` with a flex layout using the sidebar sub-component:

```html
<div class="flex h-full">
  <app-job-editor-sidebar
    [sections]="sections"
    [activeSection]="activeSection"
    [jobId]="data.uniqueJobId"
    (sectionClicked)="scrollToSection($event)"
    (save)="saveJob()"
    (approve)="approveJob()"
  />

  <!-- Scrollable form content -->
  <div class="flex-1 overflow-y-auto p-6 space-y-10" #scrollContainer>
    <section id="section-basic">
      <h3 class="text-lg font-semibold border-b border-gray-700 pb-2 mb-4">Basic Information</h3>
      <!-- existing form fields from Tab 2 -->
    </section>

    <section id="section-client">
      <h3 class="text-lg font-semibold border-b border-gray-700 pb-2 mb-4">Client Information</h3>
      <!-- existing read-only fields from Tab 3 -->
    </section>

    <!-- ... repeat for all 9 sections, moving content from each tab -->
  </div>
</div>
```

- [ ] **Step 4: Add scroll tracking to highlight active section in sidebar**

Add an `IntersectionObserver` in `ngAfterViewInit` to track which section is currently in view:

```typescript
sections = [
  { id: 'basic', label: 'Basic Info' },
  { id: 'client', label: 'Client Info' },
  { id: 'consultants', label: 'Consultants' },
  { id: 'budget', label: 'Budget & Insurance' },
  { id: 'payment', label: 'Payment & Terms' },
  { id: 'files', label: 'Files' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'notes', label: 'Notes' },
  { id: 'system', label: 'System' },
];

activeSection = 'basic';

ngAfterViewInit() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          this.activeSection = entry.target.id.replace('section-', '');
        }
      }
    },
    { threshold: 0.3 }
  );

  for (const section of this.sections) {
    const el = document.getElementById(`section-${section.id}`);
    if (el) observer.observe(el);
  }
}

scrollToSection(id: string) {
  document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth' });
}
```

- [ ] **Step 5: Remove MatTabsModule if no longer used elsewhere**

Check if `MatTabsModule` is used in other components in the admin app. If only used in jobsEdit, remove it from the imports. If used elsewhere, leave it.

- [ ] **Step 6: Build and verify**

Run: `cd "/Users/damonbodine/EHSCN -Admin/ehs_admin" && npx ng build --configuration development 2>&1 | tail -10`

- [ ] **Step 7: Manual smoke test**

Run: `cd "/Users/damonbodine/EHSCN -Admin/ehs_admin" && npx ng serve --port 4201`

Navigate to a job in the admin panel. Verify:
- All sections render as a scrollable page
- Sidebar navigation highlights the active section
- Clicking sidebar links scrolls to the correct section
- All form fields are functional (edit title, assign consultants, add transactions)
- Save button works
- Approve/Reject works

- [ ] **Step 8: Commit**

```bash
git add src/features/jobs/jobsEdit/ src/features/jobs/job-editor-sidebar/
git commit -m "feat: refactor admin job editor from tabs to scrollable single-form"
```

---

## Execution Order

These task groups can be worked **in parallel** since they touch different repos/files:

```
Group A (Calendar) ──────────────────► Done
Group B (Form) ── depends on A2 ────► Done
Group C (Chatbot) ──────────────────► Done
Group D (Admin Editor) ─────────────► Done
```

**Recommended sequence if working serially:**
1. **A1-A2** (env config + BookingButton) — 10 min, unblocks Group B
2. **B1** (simplified form) — 30-45 min, highest visual impact for demo
3. **C1-C3** (backend chatbot) — 20 min
4. **C4-C7** (frontend chatbot) — 30-45 min
5. **A3-A6** (integrate BookingButton across all touchpoints) — 20 min
6. **D1** (admin editor) — 30-45 min

**If working with parallel subagents:** Dispatch A+B, C, and D simultaneously.
