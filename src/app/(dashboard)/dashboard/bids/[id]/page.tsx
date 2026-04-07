import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getBid } from "@/lib/bids/queries";
import { withdrawBid } from "@/actions/bids";
import { BidStatusBadge } from "@/components/bids/bid-status-badge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const bid = await getBid(id);
  return {
    title: bid
      ? `Bid on ${bid.jobs?.title ?? "Job"} — EHSCN Dashboard`
      : "Bid Not Found",
  };
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatCurrency(n: number): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export default async function BidDetailPage({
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

  const bid = await getBid(id);
  if (!bid) notFound();

  // RLS enforces access; check ownership to conditionally show withdraw button
  const isOwner = bid.consultant_id === user.id;

  const withdrawAction = async () => {
    "use server";
    await withdrawBid(id);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link
        href="/dashboard/bids"
        className="text-sm text-text-muted hover:text-aqua transition-colors"
      >
        &larr; Back to My Bids
      </Link>

      <div className="mt-4 mb-8">
        <BidStatusBadge status={bid.status} />
        <h1 className="mt-3 font-display text-3xl font-bold text-text-primary">
          Your Bid on{" "}
          <Link
            href={`/dashboard/jobs/${bid.job_id}`}
            className="gradient-text hover:underline"
          >
            {bid.jobs?.title ?? "this job"}
          </Link>
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-text-muted mb-2">
              Bid Amount
            </h2>
            <p className="font-display text-4xl font-bold text-text-primary">
              {formatCurrency(bid.amount)}
            </p>
          </section>

          <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-text-muted mb-3">
              Cover Message
            </h2>
            <p className="text-text-primary whitespace-pre-wrap leading-relaxed">
              {bid.cover_message}
            </p>
          </section>

          {bid.status === "rejected" && bid.rejection_reason && (
            <section className="p-4 bg-red-50 border border-red-200 rounded-[var(--radius-default)]">
              <p className="text-sm font-display font-semibold text-red-700">
                Status Update
              </p>
              <p className="mt-1 text-sm text-red-600">
                {bid.rejection_reason}
              </p>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-text-muted mb-4">
              Timeline
            </h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-text-muted">Proposed Start</dt>
                <dd className="font-medium mt-0.5">
                  {formatDate(bid.proposed_start_date)}
                </dd>
              </div>
              <div>
                <dt className="text-text-muted">Proposed Completion</dt>
                <dd className="font-medium mt-0.5">
                  {formatDate(bid.proposed_completion_date)}
                </dd>
              </div>
              <div>
                <dt className="text-text-muted">Submitted</dt>
                <dd className="font-medium mt-0.5">
                  {formatDate(bid.created_at)}
                </dd>
              </div>
              {bid.accepted_at && (
                <div>
                  <dt className="text-text-muted">Accepted</dt>
                  <dd className="font-medium mt-0.5 text-green-600">
                    {formatDate(bid.accepted_at)}
                  </dd>
                </div>
              )}
              {bid.rejected_at && (
                <div>
                  <dt className="text-text-muted">Decided</dt>
                  <dd className="font-medium mt-0.5">
                    {formatDate(bid.rejected_at)}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {isOwner && bid.status === "pending" && (
            <section className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
              <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-text-muted mb-3">
                Actions
              </h2>
              <form action={withdrawAction}>
                <button
                  type="submit"
                  className="w-full px-4 py-2 border border-red-200 text-red-600 font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-red-50 transition-colors"
                >
                  Withdraw Bid
                </button>
              </form>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
