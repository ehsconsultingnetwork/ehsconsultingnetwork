import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getClientReceivedBids, getClientReceivedBidCounts } from "@/lib/bids/queries";
import { ClientBidCard } from "@/components/bids/bid-card";
import { BidActions } from "@/components/bids/bid-actions";
import type { BidStatus } from "@/lib/bids/types";

export const metadata = {
  title: "Received Bids — EHSCN Dashboard",
};

const TABS: { key: BidStatus | "all"; label: string }[] = [
  { key: "all",       label: "All"          },
  { key: "pending",   label: "Pending"      },
  { key: "accepted",  label: "Accepted"     },
  { key: "rejected",  label: "Not Selected" },
  { key: "withdrawn", label: "Withdrawn"    },
];

export default async function ReceivedBidsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const role = user.user_metadata?.role || "client";
  if (role !== "client") redirect("/dashboard");

  const activeStatus = (status as BidStatus) || undefined;
  const [bids, counts] = await Promise.all([
    getClientReceivedBids(user.id, activeStatus),
    getClientReceivedBidCounts(user.id),
  ]);

  return (
    <div className="max-w-[var(--width-max)] mx-auto px-6 py-12">
      <div className="mb-2">
        <Link href="/dashboard/jobs" className="text-sm text-text-muted hover:text-aqua transition-colors">
          ← My Jobs
        </Link>
      </div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">
            Received <span className="gradient-text">Bids</span>
          </h1>
          <p className="mt-2 text-text-secondary">
            All consultant proposals across your jobs
          </p>
        </div>
      </div>

      {/* Status tabs */}
      <div className="mb-6 border-b border-border overflow-x-auto">
        <div className="flex gap-1 min-w-max">
          {TABS.map((tab) => {
            const count =
              tab.key === "all"
                ? counts.all
                : (counts as unknown as Record<string, number>)[tab.key] ?? 0;
            const isActive = tab.key === "all" ? !status : status === tab.key;
            return (
              <Link
                key={tab.key}
                href={
                  tab.key === "all"
                    ? "/dashboard/jobs/bids"
                    : `/dashboard/jobs/bids?status=${tab.key}`
                }
                className={`px-4 py-3 font-display text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? "border-aqua text-text-primary"
                    : "border-transparent text-text-muted hover:text-text-primary"
                }`}
              >
                {tab.label}{" "}
                <span className="text-text-muted">({count})</span>
              </Link>
            );
          })}
        </div>
      </div>

      {bids.length === 0 ? (
        <div className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-12 flex flex-col items-center gap-4 text-center">
          <div className="text-5xl">📭</div>
          <div>
            <p className="font-display font-semibold text-text-primary mb-1">No bids yet</p>
            <p className="text-sm text-text-muted">
              {status
                ? "No bids match this filter."
                : "Once consultants discover your jobs, their proposals will appear here."}
            </p>
          </div>
          <Link
            href="/dashboard/jobs"
            className="mt-2 text-sm text-aqua hover:underline"
          >
            View your jobs →
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {bids.map((bid) => (
            <div key={bid.id} className="space-y-3">
              {/* Job context header */}
              {bid.jobs && (
                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/jobs/${bid.jobs.id}`}
                    className="font-display text-sm font-semibold text-text-muted hover:text-aqua transition-colors"
                  >
                    📋 {bid.jobs.title}
                  </Link>
                  <span className="text-text-muted text-xs">·</span>
                  <span className="text-xs text-text-muted">
                    {bid.jobs.location_city}, {bid.jobs.location_state}
                  </span>
                </div>
              )}
              <ClientBidCard bid={bid} />
              {bid.status === "pending" && bid.jobs?.status === "approved" && (
                <BidActions bidId={bid.id} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
