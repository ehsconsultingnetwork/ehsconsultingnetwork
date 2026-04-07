import { createClient } from "@/lib/supabase/server";
import type { Bid, BidStatus, BidCounts, BidWithJob, BidWithConsultant } from "./types";

// Consultant: get all of their bids, optionally filtered by status
export async function getConsultantBids(consultantId: string, status?: BidStatus): Promise<BidWithJob[]> {
  const supabase = await createClient();
  let query = supabase
    .from("bids")
    .select("*, jobs(*)")
    .eq("consultant_id", consultantId)
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) {
    console.error("getConsultantBids error:", error);
    return [];
  }
  return (data ?? []) as BidWithJob[];
}

// Consultant: counts by status for stats
export async function getConsultantBidCounts(consultantId: string): Promise<BidCounts> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bids")
    .select("status")
    .eq("consultant_id", consultantId);

  const counts: BidCounts = { all: 0, pending: 0, accepted: 0, rejected: 0, withdrawn: 0 };
  if (error || !data) return counts;

  counts.all = data.length;
  for (const row of data) {
    const s = row.status as BidStatus;
    if (s in counts) {
      (counts as unknown as Record<string, number>)[s]++;
    }
  }
  return counts;
}

// Get a single bid (RLS enforces access)
export async function getBid(id: string): Promise<BidWithJob | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bids")
    .select("*, jobs(*)")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    console.error("getBid error:", error);
    return null;
  }
  return data as BidWithJob | null;
}

// Client: get all bids on a specific job
export async function getBidsForJob(jobId: string): Promise<BidWithConsultant[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bids")
    .select("*, profiles:consultant_id(full_name, company, phone)")
    .eq("job_id", jobId)
    .order("created_at", { ascending: false });
  if (error) {
    console.error("getBidsForJob error:", error);
    return [];
  }
  return (data ?? []) as BidWithConsultant[];
}

// Consultant: has this consultant already bid on this job?
export async function hasConsultantBidOnJob(consultantId: string, jobId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("bids")
    .select("id")
    .eq("consultant_id", consultantId)
    .eq("job_id", jobId)
    .maybeSingle();
  return !!data;
}

// Consultant: get their existing bid on a specific job (if any)
export async function getConsultantBidForJob(consultantId: string, jobId: string): Promise<Bid | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("bids")
    .select("*")
    .eq("consultant_id", consultantId)
    .eq("job_id", jobId)
    .maybeSingle();
  return data as Bid | null;
}
