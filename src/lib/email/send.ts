import { Resend } from "resend";

// Instantiated lazily so the module loads fine when RESEND_API_KEY is absent
function getResend() {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

const FROM = "EHSCN <notifications@ehsconsultingnetwork.com>";
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ehsconsultingnetwork.com";

// Simple HTML escape for user-supplied values
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Sent to the client when a consultant submits a bid on their job
export async function sendBidReceivedEmail({
  clientEmail,
  clientName,
  jobTitle,
  jobId,
  consultantName,
  bidAmount,
}: {
  clientEmail: string;
  clientName: string;
  jobTitle: string;
  jobId: string;
  consultantName: string;
  bidAmount: number;
}) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: FROM,
    to: clientEmail,
    subject: `New bid on "${jobTitle}"`,
    html: `
      <p>Hi ${clientName},</p>
      <p><strong>${consultantName}</strong> has submitted a bid of <strong>$${bidAmount.toLocaleString()}</strong> on your job <em>${jobTitle}</em>.</p>
      <p><a href="${BASE_URL}/dashboard/jobs/${jobId}">Review the bid →</a></p>
      <hr />
      <p style="font-size:12px;color:#888;">EHS Consulting Network · You can manage notification preferences in your account settings.</p>
    `,
  });
}

// Sent to the consultant when their bid is accepted
export async function sendBidAcceptedEmail({
  consultantEmail,
  consultantName,
  jobTitle,
  jobId,
  bidId,
}: {
  consultantEmail: string;
  consultantName: string;
  jobTitle: string;
  jobId: string;
  bidId: string;
}) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: FROM,
    to: consultantEmail,
    subject: `Your bid was accepted — ${jobTitle}`,
    html: `
      <p>Hi ${consultantName},</p>
      <p>Great news! Your bid on <em>${jobTitle}</em> has been <strong>accepted</strong>.</p>
      <p>The client will be in touch shortly to coordinate next steps.</p>
      <p><a href="${BASE_URL}/dashboard/bids/${bidId}">View your bid →</a></p>
      <hr />
      <p style="font-size:12px;color:#888;">EHS Consulting Network</p>
    `,
  });
}

// Sent to the consultant when their bid is rejected
export async function sendBidRejectedEmail({
  consultantEmail,
  consultantName,
  jobTitle,
  bidId,
  reason,
}: {
  consultantEmail: string;
  consultantName: string;
  jobTitle: string;
  bidId: string;
  reason?: string;
}) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: FROM,
    to: consultantEmail,
    subject: `Bid update on "${jobTitle}"`,
    html: `
      <p>Hi ${consultantName},</p>
      <p>Your bid on <em>${jobTitle}</em> was not selected this time.</p>
      ${reason ? `<p><strong>Client's note:</strong> ${reason}</p>` : ""}
      <p>Keep an eye on new opportunities in your <a href="${BASE_URL}/dashboard/discover">discovery feed</a>.</p>
      <hr />
      <p style="font-size:12px;color:#888;">EHS Consulting Network</p>
    `,
  });
}

// ─── Onboarding email sequence ───────────────────────────────────────────────

// Email 1: Sent immediately after consultant signup
export async function sendOnboardingWelcomeEmail({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const resend = getResend();
  if (!resend) return;
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Welcome to EHSCN — let's build your profile",
    html: `
      <p>Hi ${esc(name)},</p>
      <p>You're in! The next step is building your consultant profile — it takes about 5 minutes and we'll guide you through it.</p>
      <p><a href="${BASE_URL}/onboarding">Start your profile →</a></p>
      <hr /><p style="font-size:12px;color:#888;">EHS Consulting Network</p>
    `,
  });
}

// Email 2: Sent after Step 1 (core profile) completes
export async function sendOnboardingStep1CompleteEmail({
  email,
  name,
  city,
  state,
}: {
  email: string;
  name: string;
  city: string;
  state: string;
}) {
  const resend = getResend();
  if (!resend) return;
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Your profile is live — here are jobs near you",
    html: `
      <p>Hi ${esc(name)},</p>
      <p>Your profile is live! There are active jobs in <strong>${esc(city)}, ${esc(state)}</strong> right now.</p>
      <p>Add your credentials to unlock bidding:</p>
      <p><a href="${BASE_URL}/onboarding">Continue profile setup →</a></p>
      <hr /><p style="font-size:12px;color:#888;">EHS Consulting Network</p>
    `,
  });
}

// Email 3: Sent after Step 2 (credentials) completes
export async function sendOnboardingStep2CompleteEmail({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const resend = getResend();
  if (!resend) return;
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "One step left — upload your insurance certificate",
    html: `
      <p>Hi ${esc(name)},</p>
      <p>Almost there! The last step is uploading your insurance certificate so we can verify your account.</p>
      <p><a href="${BASE_URL}/onboarding">Upload documents →</a></p>
      <hr /><p style="font-size:12px;color:#888;">EHS Consulting Network</p>
    `,
  });
}

// Email 4: Sent after Step 3 (documents) are uploaded
export async function sendOnboardingDocumentsReceivedEmail({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const resend = getResend();
  if (!resend) return;
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Got your documents — we'll review within 1 business day",
    html: `
      <p>Hi ${esc(name)},</p>
      <p>We received your documents and will review them within 1 business day.</p>
      <p>In the meantime, explore available jobs:</p>
      <p><a href="${BASE_URL}/dashboard/discover">Browse jobs →</a></p>
      <hr /><p style="font-size:12px;color:#888;">EHS Consulting Network</p>
    `,
  });
}

// Email 5: Sent when admin approves documents (call from admin action)
export async function sendOnboardingApprovedEmail({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const resend = getResend();
  if (!resend) return;
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "You're a Verified Consultant — start bidding",
    html: `
      <p>Hi ${esc(name)},</p>
      <p>Your documents have been verified. You're now a Verified Consultant on EHSCN.</p>
      <p><a href="${BASE_URL}/dashboard/discover">Find jobs to bid on →</a></p>
      <hr /><p style="font-size:12px;color:#888;">EHS Consulting Network</p>
    `,
  });
}

// Email 6: 24-hour abandonment nudge (call from a scheduled job or cron)
export async function sendOnboardingAbandonmentEmail({
  email,
  name,
  step,
}: {
  email: string;
  name: string;
  step: number;
}) {
  const resend = getResend();
  if (!resend) return;
  const subjects: Record<number, string> = {
    1: "You left something behind on EHSCN",
    2: "Jobs in your area are waiting",
    3: "One last step to get verified",
  };
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: subjects[step] ?? subjects[1],
    html: `
      <p>Hi ${esc(name)},</p>
      <p>Your EHSCN profile is incomplete — pick up where you left off:</p>
      <p><a href="${BASE_URL}/onboarding">Continue profile setup →</a></p>
      <hr /><p style="font-size:12px;color:#888;">EHS Consulting Network</p>
    `,
  });
}
