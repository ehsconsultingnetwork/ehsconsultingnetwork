"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type BidFormState = {
  success: boolean;
  error?: string;
  bidId?: string;
};

export async function submitBid(
  _prev: BidFormState,
  formData: FormData
): Promise<BidFormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const job_id = formData.get("job_id") as string;
  const amount_raw = formData.get("amount") as string;
  const cover_message = formData.get("cover_message") as string;
  const proposed_start_date = (formData.get("proposed_start_date") as string) || null;
  const proposed_completion_date = (formData.get("proposed_completion_date") as string) || null;

  const amount = parseFloat(amount_raw);
  if (!job_id || !amount || amount <= 0 || !cover_message) {
    return { success: false, error: "Please fill in all required fields." };
  }

  const { data, error } = await supabase
    .from("bids")
    .insert({
      job_id,
      consultant_id: user.id,
      amount,
      cover_message,
      proposed_start_date,
      proposed_completion_date,
      status: "pending",
    })
    .select("id")
    .single();

  if (error) {
    console.error("submitBid error:", error);
    if (error.code === "23505") {
      return { success: false, error: "You have already placed a bid on this job." };
    }
    return { success: false, error: "Failed to submit bid. Please try again." };
  }

  revalidatePath(`/dashboard/jobs/${job_id}`);
  revalidatePath("/dashboard/bids");
  revalidatePath("/dashboard");
  return { success: true, bidId: data.id };
}

export async function withdrawBid(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("bids")
    .update({ status: "withdrawn", withdrawn_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/dashboard/bids");
  revalidatePath(`/dashboard/bids/${id}`);
}

// Client accepts a bid — also auto-rejects all other bids on the job
// and moves the job to in_progress with selected_bidder_id set
export async function acceptBid(bidId: string) {
  const supabase = await createClient();

  // Fetch the bid to get job_id
  const { data: bid, error: bidError } = await supabase
    .from("bids")
    .select("job_id, consultant_id")
    .eq("id", bidId)
    .single();
  if (bidError || !bid) throw new Error("Bid not found");

  // Mark this bid accepted
  const now = new Date().toISOString();
  const { error: acceptError } = await supabase
    .from("bids")
    .update({ status: "accepted", accepted_at: now })
    .eq("id", bidId);
  if (acceptError) throw acceptError;

  // Auto-reject all other pending bids on the same job
  const { error: rejectError } = await supabase
    .from("bids")
    .update({
      status: "rejected",
      rejected_at: now,
      rejection_reason: "Another bid was accepted for this job.",
    })
    .eq("job_id", bid.job_id)
    .eq("status", "pending")
    .neq("id", bidId);
  if (rejectError) console.error("Auto-reject error (non-fatal):", rejectError);

  // Move job to in_progress and set selected bidder
  const { error: jobError } = await supabase
    .from("jobs")
    .update({ status: "in_progress" })
    .eq("id", bid.job_id);
  if (jobError) throw jobError;

  revalidatePath(`/dashboard/jobs/${bid.job_id}`);
  revalidatePath("/dashboard/jobs");
  revalidatePath("/dashboard/bids");
  revalidatePath("/dashboard");
}

export async function rejectBid(bidId: string, reason?: string) {
  const supabase = await createClient();
  const { data: bid } = await supabase
    .from("bids")
    .select("job_id")
    .eq("id", bidId)
    .single();

  const { error } = await supabase
    .from("bids")
    .update({
      status: "rejected",
      rejected_at: new Date().toISOString(),
      rejection_reason: reason || null,
    })
    .eq("id", bidId);
  if (error) throw error;

  if (bid) {
    revalidatePath(`/dashboard/jobs/${bid.job_id}`);
  }
  revalidatePath("/dashboard/bids");
}
