"use client";

import { useActionState } from "react";
import { submitContactForm, type ContactFormState } from "@/actions/contact";
import { Input, Textarea, Select } from "@/components/ui/input";

const INDUSTRY_OPTIONS = [
  { value: "", label: "Select Industry" },
  { value: "construction", label: "Construction" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "logistics", label: "Logistics & Warehousing" },
  { value: "energy", label: "Energy" },
  { value: "renewable-energy", label: "Renewable Energy" },
  { value: "commercial-real-estate", label: "Commercial Real Estate" },
  { value: "automotive", label: "Automotive" },
  { value: "insurance", label: "Insurance / Loss Control" },
  { value: "ehs-compliance", label: "General EHS Compliance" },
  { value: "other", label: "Other" },
];

const SERVICE_OPTIONS = [
  { value: "", label: "Select Service Type" },
  { value: "safety-audit", label: "Safety Audit" },
  { value: "osha-training", label: "OSHA Training" },
  { value: "custom-training", label: "Custom Training" },
  { value: "policy-program-dev", label: "Policy & Program Dev" },
  { value: "environmental-compliance", label: "Environmental Compliance" },
  { value: "incident-investigation", label: "Incident Investigation" },
  { value: "risk-management", label: "Risk Management" },
  { value: "ongoing-ehs-support", label: "Ongoing EHS Support" },
  { value: "general-inquiry", label: "General Inquiry" },
];

const initialState: ContactFormState = { success: false };

export function ContactForm() {
  const [state, action, isPending] = useActionState(submitContactForm, initialState);

  if (state.success) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-16 text-center">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{ background: "rgba(54,198,170,0.12)" }}
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 16l7 7 13-13"
              stroke="var(--color-aqua)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h3 className="font-display font-bold text-2xl text-text-primary">
          Message Sent!
        </h3>
        <p className="text-text-secondary max-w-sm leading-relaxed">
          Thank you for reaching out. A member of our team will review your
          request and get back to you within one business day.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      {/* Name row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="First Name *"
          name="firstName"
          placeholder="Jane"
          required
          autoComplete="given-name"
        />
        <Input
          label="Last Name *"
          name="lastName"
          placeholder="Smith"
          required
          autoComplete="family-name"
        />
      </div>

      {/* Email + Phone row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Work Email *"
          name="email"
          type="email"
          placeholder="jane@company.com"
          required
          autoComplete="email"
        />
        <Input
          label="Phone"
          name="phone"
          type="tel"
          placeholder="+1 (555) 000-0000"
          autoComplete="tel"
        />
      </div>

      {/* Company */}
      <Input
        label="Company Name *"
        name="company"
        placeholder="Acme Corp"
        required
        autoComplete="organization"
      />

      {/* Industry + Service row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Industry *"
          name="industry"
          options={INDUSTRY_OPTIONS}
          required
        />
        <Select
          label="Service Type *"
          name="serviceType"
          options={SERVICE_OPTIONS}
          required
        />
      </div>

      {/* Location + Start Date row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Location"
          name="location"
          placeholder="Chicago, IL"
          autoComplete="address-level2"
        />
        <Input
          label="Desired Start Date"
          name="startDate"
          type="date"
        />
      </div>

      {/* Project Details */}
      <Textarea
        label="Project Details *"
        name="message"
        placeholder="Tell us about your EHS needs, scope, timeline, and any specific requirements..."
        required
        rows={5}
      />

      {/* Error message */}
      {state.error && (
        <p className="text-sm font-medium" style={{ color: "#e05252" }}>
          {state.error}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full py-4 rounded-[var(--radius-default)] font-display font-bold text-sm text-white transition-all duration-200 hover:shadow-[0_8px_30px_rgba(54,198,170,0.35)] hover:-translate-y-px disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        style={{
          background: "linear-gradient(135deg, var(--color-aqua), var(--color-blue-bright))",
        }}
      >
        {isPending ? "Submitting…" : "Submit Request →"}
      </button>

      {/* Privacy disclaimer */}
      <p className="text-xs text-text-muted text-center leading-relaxed">
        By submitting this form you agree to our{" "}
        <a href="/privacy" className="underline hover:text-text-secondary transition-colors">
          Privacy Policy
        </a>
        . We never sell your information.
      </p>
    </form>
  );
}
