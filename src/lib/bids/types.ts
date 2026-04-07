import type { Job } from "@/lib/jobs/types";

export type BidStatus = "pending" | "accepted" | "rejected" | "withdrawn";

export interface Bid {
  id: string;
  job_id: string;
  consultant_id: string;
  amount: number;
  proposed_start_date: string | null;
  proposed_completion_date: string | null;
  cover_message: string;
  status: BidStatus;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
  accepted_at: string | null;
  rejected_at: string | null;
  withdrawn_at: string | null;
}

export interface BidWithJob extends Bid {
  jobs?: Job | null;
}

export interface BidWithConsultant extends Bid {
  profiles?: {
    full_name: string | null;
    company: string | null;
    phone: string | null;
  } | null;
}

export interface BidWithJobAndConsultant extends BidWithConsultant {
  jobs?: import("@/lib/jobs/types").Job | null;
}

export interface BidCounts {
  all: number;
  pending: number;
  accepted: number;
  rejected: number;
  withdrawn: number;
}
