import { BID_STATUS_LABELS, BID_STATUS_COLORS } from "@/lib/bids/constants";
import type { BidStatus } from "@/lib/bids/types";

export function BidStatusBadge({ status }: { status: BidStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full border font-display text-[0.65rem] font-bold uppercase tracking-wider ${BID_STATUS_COLORS[status]}`}>
      {BID_STATUS_LABELS[status]}
    </span>
  );
}
