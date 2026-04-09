import { Resend } from "resend";

// Instantiated lazily so the module loads fine when RESEND_API_KEY is absent
function getResend() {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

const FROM = "EHSCN <notifications@ehsconsultingnetwork.com>";
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ehsconsultingnetwork.com";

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
