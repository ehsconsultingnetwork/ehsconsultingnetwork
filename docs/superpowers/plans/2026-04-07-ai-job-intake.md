# AI Job Intake Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a side-by-side AI chat + live form preview to the "Post a Job" page so clients can describe their EHS project conversationally and have the form filled automatically.

**Architecture:** A new `JobIntakePage` client component owns `currentFields` and `isComplete` state, passing them down to `JobIntakeChat` (left panel) and an updated `JobForm` (right panel). A new Next.js API route at `/api/ai/job-intake` ports the proven Express chat-intake service with updated field mapping for the new platform.

**Tech Stack:** Next.js 15 App Router, `@anthropic-ai/sdk`, Claude Sonnet 4.6, Tailwind CSS v4, TypeScript

---

## File Map

| File | Action | Purpose |
|---|---|---|
| `src/lib/jobs/types.ts` | Modify | Add `JobIntakeFields` type |
| `src/app/api/ai/job-intake/route.ts` | Create | API route — Anthropic tool-use loop |
| `src/app/globals.css` | Modify | Add field highlight keyframe animation |
| `src/components/jobs/job-form.tsx` | Modify | Add `prefilledValues` + `isReady` props, controlled inputs |
| `src/components/jobs/job-intake-chat.tsx` | Create | AI chat panel component |
| `src/components/jobs/job-intake-page.tsx` | Create | Client component owning shared state + layout |
| `src/app/(dashboard)/dashboard/jobs/new/page.tsx` | Modify | Swap `JobForm` for `JobIntakePage`, widen max-width |
| `.env.local` | Modify | Add `ANTHROPIC_API_KEY` |

---

## Task 1: Install Anthropic SDK and configure env

**Files:**
- Modify: `.env.local`

- [ ] **Step 1: Install SDK**

```bash
cd /Users/damonbodine/EHSCN-Frontend/ehscn-platform
npm install @anthropic-ai/sdk
```

Expected output: `added 1 package` (or similar, no errors)

- [ ] **Step 2: Add API key to .env.local**

Open `.env.local` and append:
```
ANTHROPIC_API_KEY=REDACTED-ANTHROPIC-KEY
```

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "feat: install @anthropic-ai/sdk"
```

---

## Task 2: Add `JobIntakeFields` type

**Files:**
- Modify: `src/lib/jobs/types.ts`

- [ ] **Step 1: Add type export**

In `src/lib/jobs/types.ts`, append after the `JobCounts` interface:

```ts
export type JobIntakeFields = Pick<Job,
  | 'title' | 'description' | 'scope' | 'scope_other'
  | 'location_city' | 'location_state' | 'start_date'
  | 'proposal_deadline' | 'estimated_duration'
  | 'budget_min' | 'budget_max' | 'budget_type'
>;
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/lib/jobs/types.ts
git commit -m "feat: add JobIntakeFields type"
```

---

## Task 3: Create the AI job intake API route

**Files:**
- Create: `src/app/api/ai/job-intake/route.ts`

- [ ] **Step 1: Create the route file**

Create `src/app/api/ai/job-intake/route.ts` with the full contents:

```ts
import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import type { JobIntakeFields } from '@/lib/jobs/types';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are an EHS (Environmental Health & Safety) project intake assistant for the EHS Consulting Network. Your job is to interview clients about their project needs and extract structured information to populate a job posting form.

You are friendly, professional, and knowledgeable about EHS services including:
- Safety audits and inspections (scope: audit)
- OSHA compliance assessments (scope: compliance_assessment)
- Site inspections (scope: inspection)
- Safety training programs (scope: training)
- Policy and procedure development (scope: policy_development)
- Ongoing EHS consulting and program management (scope: consulting)

Ask ONE question at a time. Start by asking what kind of EHS work they need. Then ask about location, facility details, timeline, and budget. Keep questions conversational and brief.

After each user message, call update_job_fields with any information you can extract. Then call ask_followup with your next question.

When you have enough information (at minimum: scope, description, city, and state), call ask_followup with isComplete: true and a message like "The form on the right is filled in — review it and hit Post Job when you're ready!"`;

const TOOLS: Anthropic.Tool[] = [
  {
    name: 'update_job_fields',
    description: 'Update the job form with information extracted from the conversation. Call this every time the user provides relevant info.',
    input_schema: {
      type: 'object' as const,
      properties: {
        title: { type: 'string', description: 'A descriptive project title' },
        scope: {
          type: 'string',
          enum: ['audit', 'compliance_assessment', 'inspection', 'training', 'policy_development', 'consulting', 'other'],
          description: 'The primary EHS service type',
        },
        scope_other: { type: 'string', description: 'Description when scope is other' },
        description: { type: 'string', description: 'Detailed description of the work, enriched from conversation context' },
        location: { type: 'string', description: 'City and state in "City, ST" format (e.g. "Houston, TX")' },
        start_date: { type: 'string', description: 'Desired start date in YYYY-MM-DD format' },
        proposal_deadline: { type: 'string', description: 'Deadline for bids in YYYY-MM-DD format' },
        estimated_duration: { type: 'string', description: 'How long the project will take (e.g. "2 weeks", "1 month")' },
        budget_type: {
          type: 'string',
          enum: ['hourly', 'fixed', 'range'],
          description: 'How the budget is structured',
        },
        budget_min: { type: 'number', description: 'Budget amount or minimum in USD' },
        budget_max: { type: 'number', description: 'Maximum budget in USD (range type only)' },
      },
    },
  },
  {
    name: 'ask_followup',
    description: 'Ask the user a follow-up question. Include quickOptions chips for common answers.',
    input_schema: {
      type: 'object' as const,
      properties: {
        question: { type: 'string', description: 'The question to ask' },
        quickOptions: {
          type: 'array',
          items: { type: 'string' },
          description: 'Quick-select option chips (optional)',
        },
        isComplete: {
          type: 'boolean',
          description: 'Set true when enough info has been gathered',
        },
      },
      required: ['question'],
    },
  },
];

type IntakeMessage = { role: 'user' | 'assistant'; content: string };

export async function POST(req: NextRequest) {
  try {
    const { messages, currentFields }: {
      messages: IntakeMessage[];
      currentFields: Partial<JobIntakeFields>;
    } = await req.json();

    // Seed opening message if empty — triggers the greeting
    const anthropicMessages: Anthropic.MessageParam[] =
      messages.length === 0
        ? [{ role: 'user', content: 'start' }]
        : messages.map(m => ({ role: m.role, content: m.content }));

    let updatedFields = { ...currentFields };
    let reply = '';
    let quickOptions: string[] = [];
    let isComplete = false;

    let response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools: TOOLS,
      messages: anthropicMessages,
    });

    let conversationMessages = [...anthropicMessages];
    let rounds = 0;

    while (rounds < 3) {
      rounds++;
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type === 'tool_use') {
          if (block.name === 'update_job_fields') {
            const input = block.input as Record<string, unknown>;

            // Split "City, ST" location into separate fields
            if (typeof input.location === 'string') {
              const parts = input.location.split(',').map(s => s.trim());
              input.location_city = parts[0] ?? '';
              input.location_state = parts[1] ?? '';
              delete input.location;
            }

            updatedFields = { ...updatedFields, ...(input as Partial<JobIntakeFields>) };
            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: 'Fields updated.',
            });
          } else if (block.name === 'ask_followup') {
            const input = block.input as {
              question: string;
              quickOptions?: string[];
              isComplete?: boolean;
            };
            reply = input.question;
            quickOptions = input.quickOptions ?? [];
            isComplete = input.isComplete ?? false;
            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: 'Question delivered.',
            });
          }
        } else if (block.type === 'text' && !reply) {
          reply = block.text;
        }
      }

      if (reply) break;

      if (response.stop_reason === 'tool_use' && toolResults.length > 0) {
        conversationMessages = [
          ...conversationMessages,
          { role: 'assistant', content: response.content },
          { role: 'user', content: toolResults },
        ];
        response = await anthropic.messages.create({
          model: 'claude-sonnet-4-6',
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          tools: TOOLS,
          messages: conversationMessages,
        });
      } else {
        break;
      }
    }

    if (!reply) {
      reply = 'Thanks! Could you tell me more about your project?';
    }

    return NextResponse.json({ reply, quickOptions, updatedFields, isComplete });
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'status' in error &&
      (error as { status: number }).status === 429
    ) {
      return NextResponse.json(
        { error: 'AI service is temporarily busy. Please try again in a moment.' },
        { status: 429 }
      );
    }
    console.error('job-intake error:', error);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Start dev server and test route with curl**

```bash
npm run dev &
sleep 3
curl -s -X POST http://localhost:3000/api/ai/job-intake \
  -H "Content-Type: application/json" \
  -d '{"messages":[],"currentFields":{}}' | jq .
```

Expected: JSON response with `reply` containing a greeting question, `quickOptions` array, `updatedFields` object, `isComplete: false`

- [ ] **Step 4: Commit**

```bash
git add src/app/api/ai/job-intake/route.ts
git commit -m "feat: AI job intake API route — port of Express chat-intake service"
```

---

## Task 4: Add field highlight animation

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add keyframe and utility class**

Open `src/app/globals.css` and append at the end:

```css
/* AI field highlight — fires when AI pre-fills a form field */
@keyframes field-highlight {
  0%   { box-shadow: 0 0 0 3px rgba(54, 198, 170, 0.45); }
  100% { box-shadow: none; }
}

.field-ai-highlight {
  animation: field-highlight 1.5s ease-out forwards;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/globals.css
git commit -m "feat: add AI field highlight animation"
```

---

## Task 5: Update JobForm to accept prefilled values

**Files:**
- Modify: `src/components/jobs/job-form.tsx`

- [ ] **Step 1: Replace the entire file**

Replace `src/components/jobs/job-form.tsx` with:

```tsx
"use client";

import { useActionState, useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createJob, type JobFormState } from "@/actions/jobs";
import { Input, Textarea, Select } from "@/components/ui/input";
import { SCOPE_LABELS, US_STATES } from "@/lib/jobs/constants";
import type { JobScope, JobIntakeFields } from "@/lib/jobs/types";

const SCOPE_OPTIONS = Object.entries(SCOPE_LABELS) as [JobScope, string][];

const STATE_OPTIONS = [
  { value: "", label: "Select state..." },
  ...US_STATES.map((s) => ({ value: s.code, label: s.name })),
];

const BUDGET_TYPE_OPTIONS = [
  { value: "", label: "Select type..." },
  { value: "hourly", label: "Hourly" },
  { value: "fixed", label: "Fixed" },
  { value: "range", label: "Range" },
];

const initialState: JobFormState = { success: false };

interface JobFormProps {
  prefilledValues?: Partial<JobIntakeFields>;
  isReady?: boolean;
}

export function JobForm({ prefilledValues, isReady = false }: JobFormProps) {
  const router = useRouter();
  const [showDetails, setShowDetails] = useState(false);
  const [scope, setScope] = useState<string>("");
  const [budgetType, setBudgetType] = useState<string>("");
  const [values, setValues] = useState<Partial<JobIntakeFields>>({});
  const [highlighted, setHighlighted] = useState<Set<string>>(new Set());
  const prevFieldsRef = useRef<Partial<JobIntakeFields>>({});

  const [state, formAction, pending] = useActionState<JobFormState, FormData>(
    createJob,
    initialState
  );

  useEffect(() => {
    if (state.success && state.jobId) {
      router.push(`/dashboard/jobs/${state.jobId}`);
    }
  }, [state.success, state.jobId, router]);

  // Sync AI-extracted fields into local controlled state
  useEffect(() => {
    if (!prefilledValues) return;

    const changed = (Object.keys(prefilledValues) as (keyof JobIntakeFields)[]).filter(
      (k) =>
        prefilledValues[k] !== undefined &&
        prefilledValues[k] !== prevFieldsRef.current[k]
    );

    if (changed.length === 0) return;

    prevFieldsRef.current = prefilledValues;
    setValues((prev) => ({ ...prev, ...prefilledValues }));

    if (prefilledValues.scope) setScope(prefilledValues.scope);
    if (prefilledValues.budget_type) setBudgetType(prefilledValues.budget_type);
    // Auto-expand step 2 if AI filled optional fields
    if (prefilledValues.proposal_deadline || prefilledValues.estimated_duration) {
      setShowDetails(true);
    }

    const changedSet = new Set(changed.map(String));
    setHighlighted(changedSet);
    const timer = setTimeout(() => setHighlighted(new Set()), 1500);
    return () => clearTimeout(timer);
  }, [prefilledValues]);

  function fieldClass(name: string, base = "") {
    return highlighted.has(name) ? `${base} field-ai-highlight` : base;
  }

  return (
    <form action={formAction} className="space-y-6">
      {/* ── Container border changes when AI is ready ─────────────────── */}
      <div
        className={`transition-all duration-500 rounded-[var(--radius-lg)] ${
          isReady ? "ring-2 ring-aqua/40 shadow-[0_0_24px_rgba(54,198,170,0.12)]" : ""
        }`}
      >
        {/* ── Step 1: Essentials ──────────────────────────────────────── */}
        <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6 space-y-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-aqua text-white flex items-center justify-center font-display font-bold text-sm">
              1
            </div>
            <h2 className="font-display text-lg font-semibold">The Essentials</h2>
          </div>

          {/* Title */}
          <div className={fieldClass("title")}>
            <Input
              label="Job Title"
              name="title"
              placeholder="e.g., OSHA Safety Audit — Manufacturing Facility"
              required
              value={values.title ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
            />
          </div>

          {/* Scope */}
          <div>
            <p className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-3">
              Scope of Service <span className="text-red-500">*</span>
            </p>
            <input type="hidden" name="scope" value={scope} />
            <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${fieldClass("scope")}`}>
              {SCOPE_OPTIONS.map(([key, label]) => (
                <label
                  key={key}
                  className={`flex items-center gap-3 px-4 py-3 rounded-[var(--radius-default)] border cursor-pointer transition-all duration-150 ${
                    scope === key
                      ? "border-aqua bg-aqua/5 text-text-primary"
                      : "border-border bg-bg-secondary text-text-secondary hover:border-border-hover"
                  }`}
                >
                  <input
                    type="radio"
                    name="_scope_radio"
                    value={key}
                    checked={scope === key}
                    onChange={() => setScope(key)}
                    className="sr-only"
                  />
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                      scope === key ? "border-aqua" : "border-border"
                    }`}
                  >
                    {scope === key && (
                      <span className="w-2 h-2 rounded-full bg-aqua block" />
                    )}
                  </span>
                  <span className="font-display text-sm font-medium">{label}</span>
                </label>
              ))}
            </div>

            {scope === "other" && (
              <div className="mt-3">
                <Input
                  label="Please describe the scope"
                  name="scope_other"
                  placeholder="Describe what type of EHS service you need"
                  required
                  value={values.scope_other ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, scope_other: e.target.value }))}
                />
              </div>
            )}
          </div>

          {/* Description */}
          <div className={fieldClass("description")}>
            <Textarea
              label="Description"
              name="description"
              placeholder="Describe the work needed, site conditions, any specific requirements or certifications..."
              rows={5}
              required
              value={values.description ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
            />
          </div>

          {/* Location */}
          <div>
            <p className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">
              Location <span className="text-red-500">*</span>
            </p>
            <div className="flex gap-3">
              <div className={`flex-1 ${fieldClass("location_city")}`}>
                <Input
                  name="location_city"
                  placeholder="City"
                  required
                  aria-label="City"
                  value={values.location_city ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, location_city: e.target.value }))}
                />
              </div>
              <div className={`w-48 ${fieldClass("location_state")}`}>
                <Select
                  name="location_state"
                  options={STATE_OPTIONS}
                  required
                  aria-label="State"
                  value={values.location_state ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, location_state: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>

          {/* Start date */}
          <div className={fieldClass("start_date")}>
            <Input
              label="Start Date (optional)"
              name="start_date"
              type="date"
              value={values.start_date ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, start_date: e.target.value }))}
            />
          </div>
        </section>

        {/* ── Step 2: Details (expandable) ─────────────────────────────── */}
        <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6 mt-4">
          {!showDetails ? (
            <button
              type="button"
              onClick={() => setShowDetails(true)}
              className="w-full text-left flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border-2 border-border flex items-center justify-center font-display font-bold text-sm text-text-muted group-hover:border-aqua group-hover:text-aqua transition-colors">
                  2
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold">Add More Details</h2>
                  <p className="text-xs text-text-muted">
                    Optional — helps consultants bid accurately
                  </p>
                </div>
              </div>
              <span className="text-text-muted text-xl group-hover:text-aqua transition-colors">
                +
              </span>
            </button>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-aqua text-white flex items-center justify-center font-display font-bold text-sm">
                  2
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold">More Details</h2>
                  <p className="text-xs text-text-muted">
                    Optional — helps consultants bid accurately
                  </p>
                </div>
              </div>

              <div className={fieldClass("proposal_deadline")}>
                <Input
                  label="Proposal Deadline"
                  name="proposal_deadline"
                  type="date"
                  value={values.proposal_deadline ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, proposal_deadline: e.target.value }))
                  }
                />
              </div>

              <div className={fieldClass("estimated_duration")}>
                <Input
                  label="Estimated Duration"
                  name="estimated_duration"
                  placeholder="e.g., 2 weeks, 1 month"
                  value={values.estimated_duration ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, estimated_duration: e.target.value }))
                  }
                />
              </div>

              <div className={fieldClass("budget_type")}>
                <Select
                  label="Budget Type"
                  name="budget_type"
                  options={BUDGET_TYPE_OPTIONS}
                  value={budgetType}
                  onChange={(e) => {
                    setBudgetType(e.target.value);
                    setValues((v) => ({
                      ...v,
                      budget_type: e.target.value as JobIntakeFields["budget_type"],
                    }));
                  }}
                />
              </div>

              {(budgetType === "hourly" || budgetType === "fixed") && (
                <div className={fieldClass("budget_min")}>
                  <Input
                    label={budgetType === "hourly" ? "Rate ($/hr)" : "Fixed Amount ($)"}
                    name="budget_min"
                    type="number"
                    min={0}
                    step={0.01}
                    placeholder="0.00"
                    value={values.budget_min?.toString() ?? ""}
                    onChange={(e) =>
                      setValues((v) => ({
                        ...v,
                        budget_min: e.target.value ? parseFloat(e.target.value) : undefined,
                      }))
                    }
                  />
                </div>
              )}

              {budgetType === "range" && (
                <div className="flex gap-3">
                  <div className={`flex-1 ${fieldClass("budget_min")}`}>
                    <Input
                      label="Min Budget ($)"
                      name="budget_min"
                      type="number"
                      min={0}
                      step={0.01}
                      placeholder="0.00"
                      value={values.budget_min?.toString() ?? ""}
                      onChange={(e) =>
                        setValues((v) => ({
                          ...v,
                          budget_min: e.target.value ? parseFloat(e.target.value) : undefined,
                        }))
                      }
                    />
                  </div>
                  <div className={`flex-1 ${fieldClass("budget_max")}`}>
                    <Input
                      label="Max Budget ($)"
                      name="budget_max"
                      type="number"
                      min={0}
                      step={0.01}
                      placeholder="0.00"
                      value={values.budget_max?.toString() ?? ""}
                      onChange={(e) =>
                        setValues((v) => ({
                          ...v,
                          budget_max: e.target.value ? parseFloat(e.target.value) : undefined,
                        }))
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Error message */}
      {state.error && (
        <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-[var(--radius-default)] px-4 py-3">
          {state.error}
        </p>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 border border-border text-text-primary font-display font-semibold text-sm rounded-[var(--radius-default)] hover:bg-bg-secondary transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending || !scope || !isReady}
          className="px-8 py-3 bg-amber text-white font-display font-semibold text-sm rounded-[var(--radius-default)] shadow-[0_4px_20px_rgba(212,127,46,0.3)] hover:bg-amber-bright hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {pending ? "Posting..." : isReady ? "Post Job" : "Complete chat to post →"}
        </button>
      </div>
    </form>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/components/jobs/job-form.tsx
git commit -m "feat: JobForm accepts prefilledValues + isReady props"
```

---

## Task 6: Create the JobIntakeChat component

**Files:**
- Create: `src/components/jobs/job-intake-chat.tsx`

- [ ] **Step 1: Create the file**

Create `src/components/jobs/job-intake-chat.tsx`:

```tsx
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { JobIntakeFields } from "@/lib/jobs/types";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  quickOptions?: string[];
}

interface JobIntakeChatProps {
  onFieldsUpdate: (fields: Partial<JobIntakeFields>) => void;
  onComplete: () => void;
  isComplete: boolean;
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-1 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full bg-text-muted"
          style={{ animation: `bounce 1s ease-in-out ${i * 0.15}s infinite` }}
        />
      ))}
    </div>
  );
}

export function JobIntakeChat({ onFieldsUpdate, onComplete, isComplete }: JobIntakeChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentFields, setCurrentFields] = useState<Partial<JobIntakeFields>>({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = useCallback(
    async (userText: string | null) => {
      const updatedMessages: ChatMessage[] = userText
        ? [...messages, { role: "user" as const, content: userText }]
        : messages;

      if (userText) {
        setMessages(updatedMessages);
        setInput("");
      }

      setLoading(true);
      try {
        const res = await fetch("/api/ai/job-intake", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
            currentFields,
          }),
        });

        if (!res.ok) {
          const err = await res.json();
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: err.error ?? "Something went wrong. Please try again.",
            },
          ]);
          return;
        }

        const data: {
          reply: string;
          quickOptions: string[];
          updatedFields: Partial<JobIntakeFields>;
          isComplete: boolean;
        } = await res.json();

        setMessages((prev) => [
          ...(userText ? prev : []),
          { role: "assistant", content: data.reply, quickOptions: data.quickOptions },
        ]);

        if (data.updatedFields && Object.keys(data.updatedFields).length > 0) {
          setCurrentFields((prev) => ({ ...prev, ...data.updatedFields }));
          onFieldsUpdate(data.updatedFields);
        }

        if (data.isComplete) {
          onComplete();
        }
      } finally {
        setLoading(false);
      }
    },
    [messages, currentFields, onFieldsUpdate, onComplete]
  );

  // Trigger opening greeting exactly once on mount
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    sendMessage(null);
  }, [sendMessage]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    sendMessage(input.trim());
  }

  if (collapsed) {
    return (
      <div className="bg-bg-card border border-aqua/40 rounded-[var(--radius-lg)] p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-aqua" />
          <span className="font-display text-sm font-semibold text-aqua">
            AI assisted — form filled
          </span>
        </div>
        <button
          onClick={() => setCollapsed(false)}
          className="text-xs text-text-muted hover:text-aqua transition-colors"
        >
          Show chat
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-bg-card border border-border rounded-[var(--radius-lg)] overflow-hidden h-full min-h-[520px]">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-aqua/10 flex items-center justify-center">
          <span className="text-aqua text-sm">✦</span>
        </div>
        <div>
          <p className="font-display font-semibold text-sm">EHS Intake Assistant</p>
          <p className="text-xs text-text-muted">Filling your form as we chat</p>
        </div>
      </div>

      {/* Completion banner */}
      {isComplete && (
        <div className="mx-4 mt-3 px-4 py-2.5 bg-aqua/10 border border-aqua/30 rounded-[var(--radius-default)] flex items-center justify-between gap-3">
          <p className="text-xs font-display font-semibold text-aqua">
            Form is ready — review and post when you&rsquo;re set.
          </p>
          <button
            onClick={() => setCollapsed(true)}
            className="text-xs text-text-muted hover:text-aqua transition-colors md:hidden"
          >
            Collapse
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex flex-col gap-2 ${msg.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-amber/10 text-text-primary rounded-br-sm"
                  : "bg-bg-secondary text-text-primary rounded-bl-sm"
              }`}
            >
              {msg.content}
            </div>
            {msg.role === "assistant" && msg.quickOptions && msg.quickOptions.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-1">
                {msg.quickOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => !loading && sendMessage(opt)}
                    disabled={loading}
                    className="px-3 py-1.5 text-xs font-display font-medium border border-aqua/40 text-aqua rounded-full hover:bg-aqua/5 transition-colors disabled:opacity-50"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-start">
            <div className="bg-bg-secondary rounded-2xl rounded-bl-sm">
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="px-4 py-3 border-t border-border flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          placeholder={loading ? "Thinking..." : "Type your answer..."}
          className="flex-1 px-4 py-2.5 bg-bg-secondary border border-border rounded-[var(--radius-default)] text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua transition-colors disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2.5 bg-aqua text-white text-sm font-display font-semibold rounded-[var(--radius-default)] hover:bg-aqua-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/components/jobs/job-intake-chat.tsx
git commit -m "feat: JobIntakeChat component — AI chat panel with chips + typing indicator"
```

---

## Task 7: Create the JobIntakePage orchestrator

**Files:**
- Create: `src/components/jobs/job-intake-page.tsx`

- [ ] **Step 1: Create the file**

Create `src/components/jobs/job-intake-page.tsx`:

```tsx
"use client";

import { useState } from "react";
import { JobIntakeChat } from "@/components/jobs/job-intake-chat";
import { JobForm } from "@/components/jobs/job-form";
import type { JobIntakeFields } from "@/lib/jobs/types";

export function JobIntakePage() {
  const [currentFields, setCurrentFields] = useState<Partial<JobIntakeFields>>({});
  const [isComplete, setIsComplete] = useState(false);

  function handleFieldsUpdate(fields: Partial<JobIntakeFields>) {
    setCurrentFields((prev) => ({ ...prev, ...fields }));
  }

  return (
    <div className="flex flex-col md:flex-row gap-6 items-start">
      {/* Chat panel — left on desktop, top on mobile */}
      <div className="w-full md:w-[45%] md:sticky md:top-6">
        <JobIntakeChat
          onFieldsUpdate={handleFieldsUpdate}
          onComplete={() => setIsComplete(true)}
          isComplete={isComplete}
        />
      </div>

      {/* Form panel — right on desktop, bottom on mobile */}
      <div className="w-full md:w-[55%]">
        <JobForm prefilledValues={currentFields} isReady={isComplete} />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/components/jobs/job-intake-page.tsx
git commit -m "feat: JobIntakePage orchestrator — side-by-side layout with shared state"
```

---

## Task 8: Update the Post a Job page

**Files:**
- Modify: `src/app/(dashboard)/dashboard/jobs/new/page.tsx`

- [ ] **Step 1: Replace the page**

Replace `src/app/(dashboard)/dashboard/jobs/new/page.tsx` with:

```tsx
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { JobIntakePage } from "@/components/jobs/job-intake-page";
import Link from "next/link";

export const metadata = {
  title: "Post a Job — EHSCN Dashboard",
};

export default async function NewJobPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const role = user.user_metadata?.role || "client";
  if (role !== "client") redirect("/dashboard");

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-8">
        <Link
          href="/dashboard/jobs"
          className="text-sm text-text-muted hover:text-aqua transition-colors"
        >
          ← Back to My Jobs
        </Link>
        <h1 className="mt-4 font-display text-3xl font-bold">
          Post a <span className="gradient-text">New Job</span>
        </h1>
        <p className="mt-2 text-text-secondary">
          Chat with our AI assistant — it&rsquo;ll fill the form as you describe your project.
        </p>
      </div>

      <JobIntakePage />
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Full browser test**

With dev server running at `http://localhost:3000`:

1. Log in as a client account
2. Navigate to `/dashboard/jobs/new`
3. Verify: AI greeting appears within 2 seconds
4. Type "I need an OSHA safety audit at our manufacturing plant in Houston Texas"
5. Verify: form fields on the right start populating (scope radio selects, description fills, city = Houston, state = TX)
6. Verify: highlighted fields briefly flash aqua
7. Continue conversation until AI says form is ready
8. Verify: form border turns aqua, button changes to "Post Job"
9. Review form fields, click "Post Job"
10. Verify: redirect to new job detail page

- [ ] **Step 4: Commit**

```bash
git add src/app/(dashboard)/dashboard/jobs/new/page.tsx
git commit -m "feat: Post a Job page — wire in AI intake side-by-side layout"
```

---

## Task 9: Add bounce keyframe for typing indicator

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add bounce animation**

The `TypingIndicator` component uses `animation: bounce` which needs a keyframe definition. Open `src/app/globals.css` and append:

```css
/* Typing indicator bounce */
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-4px); }
}
```

- [ ] **Step 2: Verify dev server has no visual errors**

Reload `/dashboard/jobs/new` and confirm the typing dots animate while waiting for AI response.

- [ ] **Step 3: Final commit**

```bash
git add src/app/globals.css
git commit -m "feat: bounce keyframe for chat typing indicator"
```
