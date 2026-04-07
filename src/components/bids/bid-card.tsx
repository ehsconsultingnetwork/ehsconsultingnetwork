import Link from "next/link";
import { BidStatusBadge } from "./bid-status-badge";
import { JobStatusBadge } from "@/components/jobs/job-status-badge";
import type { BidWithJob, BidWithConsultant } from "@/lib/bids/types";

function formatCurrency(n: number): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Consultant's view of their own bids (shows job info)
export function ConsultantBidCard({ bid }: { bid: BidWithJob }) {
  return (
    <Link
      href={`/dashboard/bids/${bid.id}`}
      className="block bg-bg-card border border-border rounded-[var(--radius-lg)] p-6 hover:border-border-hover hover:shadow-[0_0_30px_var(--color-glow)] transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-lg font-semibold text-text-primary line-clamp-1">
            {bid.jobs?.title ?? "Job"}
          </h3>
          {bid.jobs && (
            <p className="text-xs text-text-muted mt-0.5">
              {bid.jobs.location_city}, {bid.jobs.location_state}
            </p>
          )}
        </div>
        <BidStatusBadge status={bid.status} />
      </div>
      <div className="flex items-baseline gap-2 mb-3">
        <span className="font-display text-2xl font-bold text-text-primary">
          {formatCurrency(bid.amount)}
        </span>
        <span className="text-xs text-text-muted">your bid</span>
      </div>
      <p className="text-sm text-text-secondary line-clamp-2">{bid.cover_message}</p>
      <div className="mt-3 pt-3 border-t border-border text-xs text-text-muted">
        <div className="flex items-center justify-between gap-3">
          <span>Submitted {formatDate(bid.created_at)}</span>
          {bid.jobs?.status && <JobStatusBadge status={bid.jobs.status} />}
        </div>
      </div>
    </Link>
  );
}

// Client's view of bids on their job (shows consultant info)
export function ClientBidCard({ bid }: { bid: BidWithConsultant }) {
  const consultantName = bid.profiles?.full_name ?? "Anonymous Consultant";
  const company = bid.profiles?.company;

  return (
    <div className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <h4 className="font-display text-base font-semibold text-text-primary">
            {consultantName}
          </h4>
          {company && <p className="text-xs text-text-muted">{company}</p>}
        </div>
        <BidStatusBadge status={bid.status} />
      </div>

      <div className="flex items-baseline gap-2 mb-4">
        <span className="font-display text-2xl font-bold text-aqua">
          {formatCurrency(bid.amount)}
        </span>
      </div>

      <p className="text-sm text-text-secondary mb-4 whitespace-pre-wrap">{bid.cover_message}</p>

      {(bid.proposed_start_date || bid.proposed_completion_date) && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted mb-4">
          {bid.proposed_start_date && <span>Start: {formatDate(bid.proposed_start_date)}</span>}
          {bid.proposed_completion_date && <span>Complete by: {formatDate(bid.proposed_completion_date)}</span>}
        </div>
      )}

      <div className="text-xs text-text-muted">
        Submitted {formatDate(bid.created_at)}
      </div>
    </div>
  );
}
