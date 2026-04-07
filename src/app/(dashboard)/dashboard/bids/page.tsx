import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getConsultantBids, getConsultantBidCounts } from "@/lib/bids/queries";
import { ConsultantBidCard } from "@/components/bids/bid-card";
import { EmptyState } from "@/components/jobs/empty-state";
import type { BidStatus } from "@/lib/bids/types";

const TABS: { key: BidStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "rejected", label: "Not Selected" },
  { key: "withdrawn", label: "Withdrawn" },
];

export const metadata = {
  title: "My Bids — EHSCN Dashboard",
};

export default async function MyBidsPage({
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
  if (role !== "consultant") redirect("/dashboard");

  const activeTab = (status as BidStatus) || undefined;
  const bids = await getConsultantBids(user.id, activeTab);
  const counts = await getConsultantBidCounts(user.id);

  return (
    <div className="max-w-[var(--width-max)] mx-auto px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">
            My <span className="gradient-text">Bids</span>
          </h1>
          <p className="mt-2 text-text-secondary">
            Track your submitted proposals and awarded work
          </p>
        </div>
        <Link
          href="/dashboard/discover"
          className="inline-flex items-center gap-2 px-6 py-3 bg-amber text-white font-display font-semibold text-sm rounded-[var(--radius-default)] shadow-[0_4px_20px_rgba(212,127,46,0.3)] hover:bg-amber-bright hover:-translate-y-0.5 transition-all duration-200"
        >
          Discover Jobs &rarr;
        </Link>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-border overflow-x-auto">
        <div className="flex gap-1 min-w-max">
          {TABS.map((tab) => {
            const count =
              tab.key === "all"
                ? counts.all
                : (counts as unknown as Record<string, number>)[tab.key] ?? 0;
            const isActive =
              tab.key === "all" ? !status : status === tab.key;
            return (
              <Link
                key={tab.key}
                href={
                  tab.key === "all"
                    ? "/dashboard/bids"
                    : `/dashboard/bids?status=${tab.key}`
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
        <EmptyState
          icon="💼"
          title={activeTab ? `No ${activeTab} bids` : "No bids yet"}
          description={
            activeTab
              ? "Try a different filter."
              : "Browse available jobs and place your first bid."
          }
          ctaLabel="Discover Jobs"
          ctaHref="/dashboard/discover"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bids.map((bid) => (
            <ConsultantBidCard key={bid.id} bid={bid} />
          ))}
        </div>
      )}
    </div>
  );
}
