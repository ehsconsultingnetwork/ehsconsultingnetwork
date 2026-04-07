import type { BidStatus } from "./types";

export const BID_STATUS_LABELS: Record<BidStatus, string> = {
  pending: "Pending Review",
  accepted: "Accepted",
  rejected: "Not Selected",
  withdrawn: "Withdrawn",
};

export const BID_STATUS_COLORS: Record<BidStatus, string> = {
  pending: "bg-amber/10 text-amber border-amber/30",
  accepted: "bg-green-500/10 text-green-600 border-green-500/30",
  rejected: "bg-gray-500/10 text-gray-600 border-gray-500/30",
  withdrawn: "bg-gray-500/10 text-gray-500 border-gray-500/30",
};
