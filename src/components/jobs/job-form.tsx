"use client";

import { useActionState, useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createJob, type JobFormState } from "@/actions/jobs";
import { Input, Textarea, Select } from "@/components/ui/input";
import { SCOPE_LABELS, US_STATES } from "@/lib/jobs/constants";
import type { JobScope, JobIntakeFields } from "@/lib/jobs/types";

const INSURANCE_OPTIONS = [
  { value: "general_liability", label: "General Liability (GL)" },
  { value: "professional_liability", label: "Professional Liability (PL / E&O)" },
  { value: "workers_comp", label: "Workers' Compensation" },
  { value: "auto", label: "Commercial Auto" },
  { value: "umbrella", label: "Umbrella / Excess" },
];

const PAYMENT_TERMS_OPTIONS = [
  { value: "", label: "Select payment terms..." },
  { value: "30_days", label: "Net 30 days" },
  { value: "45_days", label: "Net 45 days" },
  { value: "60_days", label: "Net 60 days" },
  { value: "other", label: "Other / TBD" },
];

const BUDGET_COMMITMENT_OPTIONS = [
  { value: "committed", label: "Committed — budget is approved and ready" },
  { value: "exploratory", label: "Exploratory — gathering quotes, budget TBD" },
];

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
  postSubmitRedirectBase?: string;
}

export function JobForm({ prefilledValues, isReady = false, postSubmitRedirectBase }: JobFormProps) {
  const router = useRouter();
  const [showDetails, setShowDetails] = useState(false);
  const [scope, setScope] = useState<string>("");
  const [budgetType, setBudgetType] = useState<string>("");
  const [insuranceReqs, setInsuranceReqs] = useState<Set<string>>(new Set());
  const [budgetCommitment, setBudgetCommitment] = useState<string>("");
  const [values, setValues] = useState<Partial<JobIntakeFields>>({});
  const [highlighted, setHighlighted] = useState<Set<string>>(new Set());
  const prevFieldsRef = useRef<Partial<JobIntakeFields>>({});
  const userTouchedRef = useRef<Set<string>>(new Set());

  const [state, formAction, pending] = useActionState<JobFormState, FormData>(
    createJob,
    initialState
  );

  useEffect(() => {
    if (state.success && state.jobId) {
      const dest = postSubmitRedirectBase
        ? `${postSubmitRedirectBase}${state.jobId}`
        : `/dashboard/jobs/${state.jobId}`;
      router.push(dest);
    }
  }, [state.success, state.jobId, router, postSubmitRedirectBase]);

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

    // Only apply AI values for fields the user hasn't touched
    const safeUpdate = Object.fromEntries(
      Object.entries(prefilledValues).filter(([k]) => !userTouchedRef.current.has(k))
    ) as Partial<JobIntakeFields>;
    setValues((prev) => ({ ...prev, ...safeUpdate }));

    // Also guard scope/budgetType sync
    if (prefilledValues.scope && !userTouchedRef.current.has('scope')) setScope(prefilledValues.scope);
    if (prefilledValues.budget_type && !userTouchedRef.current.has('budget_type')) setBudgetType(prefilledValues.budget_type);
    // Auto-expand step 2 if AI filled optional fields
    if (
      prefilledValues.proposal_deadline ||
      prefilledValues.estimated_duration ||
      prefilledValues.budget_type ||
      prefilledValues.budget_min
    ) {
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
              onChange={(e) => { userTouchedRef.current.add('title'); setValues((v) => ({ ...v, title: e.target.value })); }}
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
                    onChange={() => { setScope(key); userTouchedRef.current.add('scope'); }}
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
                  onChange={(e) => { userTouchedRef.current.add('scope_other'); setValues((v) => ({ ...v, scope_other: e.target.value })); }}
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
              onChange={(e) => { userTouchedRef.current.add('description'); setValues((v) => ({ ...v, description: e.target.value })); }}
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
                  onChange={(e) => { userTouchedRef.current.add('location_city'); setValues((v) => ({ ...v, location_city: e.target.value })); }}
                />
              </div>
              <div className={`w-48 ${fieldClass("location_state")}`}>
                <Select
                  name="location_state"
                  options={STATE_OPTIONS}
                  required
                  aria-label="State"
                  value={values.location_state ?? ""}
                  onChange={(e) => {
                    userTouchedRef.current.add('location_state');
                    setValues((v) => ({ ...v, location_state: e.target.value }));
                  }}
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
              onChange={(e) => { userTouchedRef.current.add('start_date'); setValues((v) => ({ ...v, start_date: e.target.value })); }}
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
                  onChange={(e) => {
                    userTouchedRef.current.add('proposal_deadline');
                    setValues((v) => ({ ...v, proposal_deadline: e.target.value }));
                  }}
                />
              </div>

              <div className={fieldClass("estimated_duration")}>
                <Input
                  label="Estimated Duration"
                  name="estimated_duration"
                  placeholder="e.g., 2 weeks, 1 month"
                  value={values.estimated_duration ?? ""}
                  onChange={(e) => {
                    userTouchedRef.current.add('estimated_duration');
                    setValues((v) => ({ ...v, estimated_duration: e.target.value }));
                  }}
                />
              </div>

              <div className={fieldClass("budget_type")}>
                <Select
                  label="Budget Type"
                  name="budget_type"
                  options={BUDGET_TYPE_OPTIONS}
                  value={budgetType}
                  onChange={(e) => {
                    userTouchedRef.current.add('budget_type');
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
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={values.budget_min?.toString() ?? ""}
                    onChange={(e) => {
                      userTouchedRef.current.add('budget_min');
                      setValues((v) => ({
                        ...v,
                        budget_min: e.target.value ? parseFloat(e.target.value) : undefined,
                      }));
                    }}
                  />
                </div>
              )}

              {budgetType === "range" && (
                <div className="flex gap-3">
                  <div className={`flex-1 ${fieldClass("budget_min")}`}>
                    <Input
                      label="Min Budget ($)"
                      name="budget_min"
                      type="text"
                      inputMode="decimal"
                      placeholder="0.00"
                      value={values.budget_min?.toString() ?? ""}
                      onChange={(e) => {
                        userTouchedRef.current.add('budget_min');
                        setValues((v) => ({
                          ...v,
                          budget_min: e.target.value ? parseFloat(e.target.value) : undefined,
                        }));
                      }}
                    />
                  </div>
                  <div className={`flex-1 ${fieldClass("budget_max")}`}>
                    <Input
                      label="Max Budget ($)"
                      name="budget_max"
                      type="text"
                      inputMode="decimal"
                      placeholder="0.00"
                      value={values.budget_max?.toString() ?? ""}
                      onChange={(e) => {
                        userTouchedRef.current.add('budget_max');
                        setValues((v) => ({
                          ...v,
                          budget_max: e.target.value ? parseFloat(e.target.value) : undefined,
                        }));
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* ── Step 3: Requirements & Terms ──────────────────────────────── */}
        <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6 mt-4 space-y-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full border-2 border-border flex items-center justify-center font-display font-bold text-sm text-text-muted">
              3
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">Requirements &amp; Terms</h2>
              <p className="text-xs text-text-muted">Optional — helps consultants know if they qualify</p>
            </div>
          </div>

          {/* Budget commitment */}
          <div>
            <p className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-3">
              Budget Commitment
            </p>
            <input type="hidden" name="budget_commitment" value={budgetCommitment} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BUDGET_COMMITMENT_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 px-4 py-3 rounded-[var(--radius-default)] border cursor-pointer transition-all duration-150 ${
                    budgetCommitment === opt.value
                      ? "border-aqua bg-aqua/5 text-text-primary"
                      : "border-border bg-bg-secondary text-text-secondary hover:border-border-hover"
                  }`}
                >
                  <input
                    type="radio"
                    name="_budget_commitment_radio"
                    value={opt.value}
                    checked={budgetCommitment === opt.value}
                    onChange={() => setBudgetCommitment(opt.value)}
                    className="sr-only"
                  />
                  <span
                    className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                      budgetCommitment === opt.value ? "border-aqua" : "border-border"
                    }`}
                  >
                    {budgetCommitment === opt.value && (
                      <span className="w-2 h-2 rounded-full bg-aqua block" />
                    )}
                  </span>
                  <span className="font-display text-sm font-medium">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Insurance requirements */}
          <div>
            <p className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-3">
              Required Insurance
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {INSURANCE_OPTIONS.map((opt) => {
                const checked = insuranceReqs.has(opt.value);
                return (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-3 px-4 py-3 rounded-[var(--radius-default)] border cursor-pointer transition-all duration-150 ${
                      checked
                        ? "border-aqua bg-aqua/5 text-text-primary"
                        : "border-border bg-bg-secondary text-text-secondary hover:border-border-hover"
                    }`}
                  >
                    <input
                      type="checkbox"
                      name="insurance_requirements"
                      value={opt.value}
                      checked={checked}
                      onChange={(e) => {
                        setInsuranceReqs((prev) => {
                          const next = new Set(prev);
                          if (e.target.checked) next.add(opt.value);
                          else next.delete(opt.value);
                          return next;
                        });
                      }}
                      className="sr-only"
                    />
                    <span
                      className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                        checked ? "border-aqua bg-aqua" : "border-border"
                      }`}
                    >
                      {checked && (
                        <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 10 10">
                          <path d="M1.5 5l3 3 4-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    <span className="font-display text-sm font-medium">{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Payment terms */}
          <div>
            <Select
              label="Payment Terms"
              name="payment_terms"
              options={PAYMENT_TERMS_OPTIONS}
            />
          </div>

          {/* Contractor exclusions */}
          <div>
            <Textarea
              label="Contractor Exclusions (optional)"
              name="contractor_exclusions"
              placeholder="List any firms or consultants this job cannot be awarded to..."
              rows={2}
            />
          </div>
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
