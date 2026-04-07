import { getBidsForJob } from "@/lib/bids/queries";
import { ClientBidCard } from "./bid-card";
import { BidActions } from "./bid-actions";

export async function JobBidsList({
  jobId,
  jobStatus,
}: {
  jobId: string;
  jobStatus: string;
}) {
  const bids = await getBidsForJob(jobId);

  if (bids.length === 0) {
    return (
      <div className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-8 text-center">
        <div className="text-4xl mb-3">📭</div>
        <h3 className="font-display text-base font-semibold text-text-primary mb-1">
          No bids yet
        </h3>
        <p className="text-sm text-text-secondary">
          Once your job is approved and consultants discover it, their bids will
          appear here.
        </p>
      </div>
    );
  }

  // Sort: accepted first, then pending, then rejected/withdrawn
  const sortOrder: Record<string, number> = {
    accepted: 0,
    pending: 1,
    rejected: 2,
    withdrawn: 3,
  };
  const sorted = [...bids].sort(
    (a, b) => sortOrder[a.status] - sortOrder[b.status]
  );

  // Allow accepting only when the job is still 'approved' (no bid accepted yet)
  const canAcceptBids = jobStatus === "approved";

  return (
    <div className="space-y-4">
      <h2 className="font-display text-lg font-semibold text-text-primary">
        Bids ({bids.length})
      </h2>
      {sorted.map((bid) => (
        <div key={bid.id} className="space-y-3">
          <ClientBidCard bid={bid} />
          {canAcceptBids && bid.status === "pending" && (
            <BidActions bidId={bid.id} />
          )}
        </div>
      ))}
    </div>
  );
}
