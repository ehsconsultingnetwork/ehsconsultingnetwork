"use client";

import { useActionState, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createJob, type JobFormState } from "@/actions/jobs";
import { Input, Textarea, Select } from "@/components/ui/input";
import { SCOPE_LABELS, US_STATES } from "@/lib/jobs/constants";
import type { JobScope } from "@/lib/jobs/types";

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

export function JobForm() {
  const router = useRouter();
  const [showDetails, setShowDetails] = useState(false);
  const [scope, setScope] = useState<string>("");
  const [budgetType, setBudgetType] = useState<string>("");
  const [state, formAction, pending] = useActionState<JobFormState, FormData>(
    createJob,
    initialState
  );

  useEffect(() => {
    if (state.success && state.jobId) {
      router.push(`/dashboard/jobs/${state.jobId}`);
    }
  }, [state.success, state.jobId, router]);

  return (
    <form action={formAction} className="space-y-6">
      {/* ── Step 1: Essentials ───────────────────────────────────────── */}
      <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6 space-y-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-aqua text-white flex items-center justify-center font-display font-bold text-sm">
            1
          </div>
          <h2 className="font-display text-lg font-semibold">The Essentials</h2>
        </div>

        {/* Title */}
        <Input
          label="Job Title"
          name="title"
          placeholder="e.g., OSHA Safety Audit — Manufacturing Facility"
          required
        />

        {/* Scope of service */}
        <div>
          <p className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-3">
            Scope of Service <span className="text-red-500">*</span>
          </p>
          <input type="hidden" name="scope" value={scope} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

          {/* "Other" clarification input */}
          {scope === "other" && (
            <div className="mt-3">
              <Input
                label="Please describe the scope"
                name="scope_other"
                placeholder="Describe what type of EHS service you need"
                required
              />
            </div>
          )}
        </div>

        {/* Description */}
        <Textarea
          label="Description"
          name="description"
          placeholder="Describe the work needed, site conditions, any specific requirements or certifications..."
          rows={5}
          required
        />

        {/* Location */}
        <div>
          <p className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">
            Location <span className="text-red-500">*</span>
          </p>
          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                name="location_city"
                placeholder="City"
                required
                aria-label="City"
              />
            </div>
            <div className="w-48">
              <Select
                name="location_state"
                options={STATE_OPTIONS}
                required
                aria-label="State"
                defaultValue=""
              />
            </div>
          </div>
        </div>

        {/* Start date */}
        <Input label="Start Date (optional)" name="start_date" type="date" />
      </section>

      {/* ── Step 2: Details (expandable) ─────────────────────────────── */}
      <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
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
                <h2 className="font-display text-lg font-semibold">
                  Add More Details
                </h2>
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
                <h2 className="font-display text-lg font-semibold">
                  More Details
                </h2>
                <p className="text-xs text-text-muted">
                  Optional — helps consultants bid accurately
                </p>
              </div>
            </div>

            {/* Proposal deadline */}
            <Input
              label="Proposal Deadline"
              name="proposal_deadline"
              type="date"
            />

            {/* Estimated duration */}
            <Input
              label="Estimated Duration"
              name="estimated_duration"
              placeholder="e.g., 2 weeks, 1 month"
            />

            {/* Budget type */}
            <Select
              label="Budget Type"
              name="budget_type"
              options={BUDGET_TYPE_OPTIONS}
              value={budgetType}
              onChange={(e) => setBudgetType(e.target.value)}
            />

            {/* Budget min / max — conditional on budget type */}
            {(budgetType === "hourly" || budgetType === "fixed") && (
              <Input
                label={budgetType === "hourly" ? "Rate ($/hr)" : "Fixed Amount ($)"}
                name="budget_min"
                type="number"
                min={0}
                step={0.01}
                placeholder="0.00"
              />
            )}

            {budgetType === "range" && (
              <div className="flex gap-3">
                <div className="flex-1">
                  <Input
                    label="Min Budget ($)"
                    name="budget_min"
                    type="number"
                    min={0}
                    step={0.01}
                    placeholder="0.00"
                  />
                </div>
                <div className="flex-1">
                  <Input
                    label="Max Budget ($)"
                    name="budget_max"
                    type="number"
                    min={0}
                    step={0.01}
                    placeholder="0.00"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </section>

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
          disabled={pending || !scope}
          className="px-8 py-3 bg-amber text-white font-display font-semibold text-sm rounded-[var(--radius-default)] shadow-[0_4px_20px_rgba(212,127,46,0.3)] hover:bg-amber-bright hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {pending ? "Posting..." : "Post Job"}
        </button>
      </div>
    </form>
  );
}
