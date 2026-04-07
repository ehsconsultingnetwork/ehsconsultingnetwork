"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { submitBid, type BidFormState } from "@/actions/bids";

interface BidFormProps {
  jobId: string;
  jobTitle: string;
  postSubmitRedirectBase?: string;
}

export function BidForm({ jobId, jobTitle, postSubmitRedirectBase }: BidFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<BidFormState, FormData>(
    submitBid,
    { success: false }
  );

  useEffect(() => {
    if (state.success && state.bidId) {
      const dest = postSubmitRedirectBase
        ? `${postSubmitRedirectBase}${state.bidId}`
        : `/dashboard/bids/${state.bidId}`;
      router.push(dest);
    }
  }, [state, router, postSubmitRedirectBase]);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="job_id" value={jobId} />

      <div>
        <h3 className="font-display text-lg font-semibold mb-1">Place Your Bid</h3>
        <p className="text-sm text-text-secondary mb-4">
          Submitting a bid on &ldquo;{jobTitle}&rdquo;
        </p>
      </div>

      {/* Bid amount */}
      <div>
        <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">
          Bid Amount (USD) *
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">$</span>
          <input
            type="number"
            name="amount"
            min="0"
            step="0.01"
            required
            placeholder="5000"
            className="w-full pl-8 pr-4 py-3 bg-bg-secondary border border-border rounded-lg font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua focus:shadow-[0_0_0_3px_rgba(54,198,170,0.08)] transition-all duration-200"
          />
        </div>
      </div>

      {/* Proposed dates (side-by-side) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">
            Proposed Start Date
          </label>
          <input
            type="date"
            name="proposed_start_date"
            className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg font-body text-sm text-text-primary focus:outline-none focus:border-aqua"
          />
        </div>
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">
            Proposed Completion Date
          </label>
          <input
            type="date"
            name="proposed_completion_date"
            className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg font-body text-sm text-text-primary focus:outline-none focus:border-aqua"
          />
        </div>
      </div>

      {/* Cover message */}
      <div>
        <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">
          Cover Message *
        </label>
        <textarea
          name="cover_message"
          required
          rows={6}
          placeholder="Introduce yourself, describe your approach to this project, relevant experience, and any questions you have..."
          className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua focus:shadow-[0_0_0_3px_rgba(54,198,170,0.08)] transition-all duration-200 resize-y"
        />
      </div>

      {state.error && (
        <p className="text-red-600 text-sm">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full px-8 py-3 bg-amber text-white font-display font-semibold text-sm rounded-[var(--radius-default)] shadow-[0_4px_20px_rgba(212,127,46,0.3)] hover:bg-amber-bright hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {pending ? "Submitting..." : "Submit Bid"}
      </button>
    </form>
  );
}
