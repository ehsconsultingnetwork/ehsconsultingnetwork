import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getJob } from "@/lib/jobs/queries";
import { closeJob, completeJob, deleteJob } from "@/actions/jobs";
import { JobStatusBadge } from "@/components/jobs/job-status-badge";
import { SCOPE_LABELS } from "@/lib/jobs/constants";
import { getConsultantBidForJob } from "@/lib/bids/queries";
import { BidForm } from "@/components/bids/bid-form";
import { JobBidsList } from "@/components/bids/job-bids-list";
import { getConsultantProfile } from '@/lib/profile/queries';
import { ApprovalStatusBanner } from '@/components/profile/approval-status-banner';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getJob(id);
  return { title: job ? `${job.title} — EHSCN Dashboard` : "Job Not Found" };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const job = await getJob(id);
  if (!job) notFound();

  const role = user.user_metadata?.role || "client";
  const isOwner = job.client_id === user.id;
  const isAdmin = role === "admin";
  const isConsultant = role === "consultant";

  // Fetch consultant's existing bid on this job (if any)
  const existingBid = isConsultant
    ? await getConsultantBidForJob(user.id, job.id)
    : null;

  const consultantApprovalStatus = isConsultant
    ? (await getConsultantProfile(user.id))?.approval_status ?? 'not_submitted'
    : null;

  // Non-owners who aren't admin/consultant can't view other clients' jobs
  if (!isOwner && !isAdmin && !isConsultant) redirect("/dashboard");

  const closeAction = async () => {
    "use server";
    await closeJob(id);
  };

  const deleteAction = async () => {
    "use server";
    await deleteJob(id);
  };

  const completeAction = async () => {
    "use server";
    await completeJob(id);
  };

  const backHref = isOwner
    ? "/dashboard/jobs"
    : isConsultant
    ? "/dashboard/discover"
    : "/dashboard/admin/jobs";

  const backLabel = isOwner
    ? "My Jobs"
    : isConsultant
    ? "Discover"
    : "Job Management";

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link
        href={backHref}
        className="text-sm text-text-muted hover:text-aqua transition-colors"
      >
        ← Back to {backLabel}
      </Link>

      <div className="mt-4 flex items-start justify-between gap-4 mb-8">
        <div className="flex-1 min-w-0">
          <JobStatusBadge status={job.status} />
          <h1 className="mt-3 font-display text-3xl font-bold text-text-primary">
            {job.title}
          </h1>
          <p className="mt-2 text-text-secondary">
            {SCOPE_LABELS[job.scope]} &bull; {job.location_city},{" "}
            {job.location_state}
          </p>
        </div>
      </div>

      {/* Rejection notice */}
      {job.status === "rejected" && job.rejection_reason && (
        <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-[var(--radius-default)]">
          <p className="text-sm font-display font-semibold text-red-700">
            Rejection Reason
          </p>
          <p className="mt-1 text-sm text-red-600">{job.rejection_reason}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-text-muted mb-3">
              Description
            </h2>
            <p className="text-text-primary whitespace-pre-wrap leading-relaxed">
              {job.description}
            </p>
          </section>

          {job.scope === "other" && job.scope_other && (
            <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
              <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-text-muted mb-3">
                Scope Details
              </h2>
              <p className="text-text-primary">{job.scope_other}</p>
            </section>
          )}

          {isOwner && (
            <JobBidsList jobId={job.id} jobStatus={job.status} />
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Details card */}
          <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-text-muted mb-4">
              Details
            </h2>
            <dl className="space-y-3 text-sm">
              {job.start_date && (
                <div>
                  <dt className="text-text-muted">Start Date</dt>
                  <dd className="font-medium mt-0.5">
                    {new Date(job.start_date).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </dd>
                </div>
              )}
              {job.proposal_deadline && (
                <div>
                  <dt className="text-text-muted">Proposal Deadline</dt>
                  <dd className="font-medium mt-0.5">
                    {new Date(job.proposal_deadline).toLocaleDateString(
                      "en-US",
                      { month: "long", day: "numeric", year: "numeric" }
                    )}
                  </dd>
                </div>
              )}
              {job.estimated_duration && (
                <div>
                  <dt className="text-text-muted">Duration</dt>
                  <dd className="font-medium mt-0.5">
                    {job.estimated_duration}
                  </dd>
                </div>
              )}
              {(job.budget_min || job.budget_max) && (
                <div>
                  <dt className="text-text-muted">Budget</dt>
                  <dd className="font-medium mt-0.5">
                    {job.budget_min &&
                      `$${job.budget_min.toLocaleString()}`}
                    {job.budget_min &&
                      job.budget_max &&
                      job.budget_min !== job.budget_max &&
                      " – "}
                    {job.budget_max &&
                      job.budget_max !== job.budget_min &&
                      `$${job.budget_max.toLocaleString()}`}
                    {job.budget_type === "hourly" && "/hr"}
                  </dd>
                </div>
              )}
              {job.budget_commitment && (
                <div>
                  <dt className="text-text-muted">Budget Status</dt>
                  <dd className="font-medium mt-0.5">
                    {job.budget_commitment === "committed" ? "Committed" : "Exploratory"}
                  </dd>
                </div>
              )}
              {job.payment_terms && (
                <div>
                  <dt className="text-text-muted">Payment Terms</dt>
                  <dd className="font-medium mt-0.5">
                    {job.payment_terms === "30_days" && "Net 30"}
                    {job.payment_terms === "45_days" && "Net 45"}
                    {job.payment_terms === "60_days" && "Net 60"}
                    {job.payment_terms === "other" && "Other / TBD"}
                  </dd>
                </div>
              )}
              {job.insurance_requirements && job.insurance_requirements.length > 0 && (
                <div>
                  <dt className="text-text-muted">Required Insurance</dt>
                  <dd className="font-medium mt-0.5 space-y-0.5">
                    {job.insurance_requirements.map((ins) => (
                      <div key={ins} className="text-sm">
                        {ins === "general_liability" && "General Liability"}
                        {ins === "professional_liability" && "Professional Liability (E&O)"}
                        {ins === "workers_comp" && "Workers' Compensation"}
                        {ins === "auto" && "Commercial Auto"}
                        {ins === "umbrella" && "Umbrella / Excess"}
                      </div>
                    ))}
                  </dd>
                </div>
              )}
              {job.contractor_exclusions && (
                <div>
                  <dt className="text-text-muted">Contractor Exclusions</dt>
                  <dd className="font-medium mt-0.5 text-sm">{job.contractor_exclusions}</dd>
                </div>
              )}
              <div>
                <dt className="text-text-muted">Posted</dt>
                <dd className="font-medium mt-0.5">
                  {new Date(job.created_at).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-text-muted">Views</dt>
                <dd className="font-medium mt-0.5">{job.view_count}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Proposals</dt>
                <dd className="font-medium mt-0.5">{job.proposals_count}</dd>
              </div>
            </dl>
          </section>

          {/* Owner actions */}
          {isOwner &&
            job.status !== "deleted" &&
            job.status !== "completed" && (
              <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6 space-y-3">
                <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-text-muted mb-2">
                  Actions
                </h2>
                {(job.status === "pending" || job.status === "approved") && (
                  <form action={closeAction}>
                    <button
                      type="submit"
                      className="w-full px-4 py-2 border border-border text-text-primary font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-bg-secondary transition-colors"
                    >
                      Close Job
                    </button>
                  </form>
                )}
                {job.status === "in_progress" && (
                  <form action={completeAction}>
                    <button
                      type="submit"
                      className="w-full px-4 py-2 bg-aqua text-white font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-aqua-bright transition-colors"
                    >
                      Mark Complete
                    </button>
                  </form>
                )}
                <form action={deleteAction}>
                  <button
                    type="submit"
                    className="w-full px-4 py-2 border border-red-200 text-red-600 font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-red-50 transition-colors"
                  >
                    Delete Job
                  </button>
                </form>
              </section>
            )}

          {/* Consultant bid section */}
          {isConsultant && (
            <>
              {job.status === "approved" && !existingBid && (
                <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
                  {consultantApprovalStatus === 'approved' ? (
                    <BidForm jobId={job.id} jobTitle={job.title} />
                  ) : (
                    <ApprovalStatusBanner
                      status={consultantApprovalStatus ?? 'not_submitted'}
                      rejectionReason={null}
                      canSubmit={false}
                      incompleteSections={[]}
                    />
                  )}
                </section>
              )}

              {job.status === "approved" && existingBid && (
                <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
                  <p className="text-sm text-text-secondary mb-3">
                    You&apos;ve already submitted a bid on this job.
                  </p>
                  <Link
                    href={`/dashboard/bids/${existingBid.id}`}
                    className="inline-flex items-center gap-1 text-sm font-display font-semibold text-aqua hover:underline"
                  >
                    View your bid &rarr;
                  </Link>
                </section>
              )}

              {existingBid?.status === "accepted" && (
                <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
                  <p className="text-sm text-text-secondary mb-3">
                    {job.status === "completed"
                      ? "This engagement has been marked complete."
                      : "You were awarded this job. Coordinate delivery from your bid workspace."}
                  </p>
                  <Link
                    href={`/dashboard/bids/${existingBid.id}`}
                    className="inline-flex items-center gap-1 text-sm font-display font-semibold text-aqua hover:underline"
                  >
                    Open project bid &rarr;
                  </Link>
                </section>
              )}

              {existingBid?.status === "rejected" && (
                <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
                  <p className="text-sm text-text-muted text-center">
                    Your proposal was not selected for this job.
                  </p>
                </section>
              )}

              {existingBid?.status === "withdrawn" && (
                <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
                  <p className="text-sm text-text-muted text-center">
                    You withdrew your bid for this job.
                  </p>
                </section>
              )}

              {job.status !== "approved" && !existingBid && (
                <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
                  <p className="text-sm text-text-muted text-center">
                    Bidding closed
                  </p>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
