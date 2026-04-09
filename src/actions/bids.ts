"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { sendBidReceivedEmail, sendBidAcceptedEmail, sendBidRejectedEmail } from "@/lib/email/send";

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

  const { data: consultantProfile } = await supabase
    .from('consultant_profiles')
    .select('approval_status')
    .eq('id', user.id)
    .maybeSingle();

  if (consultantProfile?.approval_status !== 'approved') {
    return {
      success: false,
      error: 'Your profile must be approved by an admin before you can bid on jobs.',
    };
  }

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

  // Notify the client — fetch job + client info for the email
  try {
    const { data: job } = await supabase
      .from("jobs")
      .select("title, client_id, profiles!jobs_client_id_fkey(full_name, email:id)")
      .eq("id", job_id)
      .single();
    const { data: consultantProfile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .single();
    const { data: clientAuth } = await supabase.auth.admin.getUserById(
      job?.client_id ?? ""
    );
    if (job && clientAuth?.user?.email) {
      await sendBidReceivedEmail({
        clientEmail: clientAuth.user.email,
        clientName: (job.profiles as unknown as { full_name: string | null } | null)?.full_name ?? "there",
        jobTitle: job.title,
        jobId: job_id,
        consultantName: consultantProfile?.full_name ?? "A consultant",
        bidAmount: amount,
      });
    }
  } catch {
    // Non-fatal — log but don't block the response
    console.error("sendBidReceivedEmail failed");
  }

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

// Client accepts a bid — the database function validates the current
// job/bid state, rejects competing pending bids, and moves the job forward.
export async function acceptBid(bidId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("accept_bid", {
    p_bid_id: bidId,
  });
  if (error) throw error;

  const jobId = data as string | null;
  if (!jobId) throw new Error("Unable to accept bid.");

  revalidatePath(`/dashboard/jobs/${jobId}`);
  revalidatePath("/dashboard/jobs");
  revalidatePath("/dashboard/bids");
  revalidatePath("/dashboard");

  // Notify the consultant their bid was accepted
  try {
    const { data: bid } = await supabase
      .from("bids")
      .select("consultant_id, jobs(title)")
      .eq("id", bidId)
      .single();
    if (bid) {
      const { data: consultantAuth } = await supabase.auth.admin.getUserById(bid.consultant_id);
      const { data: consultantProfile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", bid.consultant_id)
        .single();
      if (consultantAuth?.user?.email) {
        await sendBidAcceptedEmail({
          consultantEmail: consultantAuth.user.email,
          consultantName: consultantProfile?.full_name ?? "there",
          jobTitle: (bid.jobs as unknown as { title: string } | null)?.title ?? "your job",
          jobId,
          bidId,
        });
      }
    }
  } catch {
    console.error("sendBidAcceptedEmail failed");
  }
}

export async function rejectBid(bidId: string, reason?: string) {
  const supabase = await createClient();
  const { data: bid } = await supabase
    .from("bids")
    .select("job_id, consultant_id, jobs(title)")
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

  // Notify the consultant their bid was not selected
  if (bid) {
    try {
      const { data: consultantAuth } = await supabase.auth.admin.getUserById(bid.consultant_id);
      const { data: consultantProfile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", bid.consultant_id)
        .single();
      if (consultantAuth?.user?.email) {
        await sendBidRejectedEmail({
          consultantEmail: consultantAuth.user.email,
          consultantName: consultantProfile?.full_name ?? "there",
          jobTitle: (bid.jobs as unknown as { title: string } | null)?.title ?? "the job",
          bidId,
          reason,
        });
      }
    } catch {
      console.error("sendBidRejectedEmail failed");
    }
  }
}
