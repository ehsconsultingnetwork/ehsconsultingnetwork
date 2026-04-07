import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getAllJobsForAdmin, getAdminJobCounts } from "@/lib/jobs/queries";
import { JobStatusBadge } from "@/components/jobs/job-status-badge";
import { JobAdminActions } from "@/components/jobs/job-admin-actions";
import { EmptyState } from "@/components/jobs/empty-state";
import { SCOPE_LABELS } from "@/lib/jobs/constants";
import type { JobStatus } from "@/lib/jobs/types";

const VALID_STATUSES = new Set<JobStatus>([
  "pending",
  "approved",
  "in_progress",
  "completed",
  "closed",
  "rejected",
]);

const TABS: { key: JobStatus | "all"; label: string }[] = [
  { key: "pending", label: "Pending Review" },
  { key: "all", label: "All" },
  { key: "approved", label: "Approved" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
  { key: "rejected", label: "Rejected" },
  { key: "closed", label: "Closed" },
];

export const metadata = {
  title: "Job Management — EHSCN Admin",
};

export default async function AdminJobsPage({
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
  if (role !== "admin") redirect("/dashboard");

  // Determine active tab — default to "pending"
  const activeTab: JobStatus | "all" =
    status === "all"
      ? "all"
      : status && VALID_STATUSES.has(status as JobStatus)
        ? (status as JobStatus)
        : "pending";

  const filterStatus = activeTab === "all" ? undefined : activeTab;
  const [jobs, counts] = await Promise.all([
    getAllJobsForAdmin(filterStatus),
    getAdminJobCounts(),
  ]);

  return (
    <div className="max-w-[var(--width-max)] mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">
          Job <span className="gradient-text">Management</span>
        </h1>
        <p className="mt-2 text-text-secondary">
          Review and moderate job postings from clients.
        </p>
      </div>

      {/* Status tabs */}
      <div className="mb-6 border-b border-border overflow-x-auto">
        <div className="flex gap-1 min-w-max">
          {TABS.map((tab) => {
            const count =
              tab.key === "all"
                ? counts.all
                : ((counts as unknown as Record<string, number>)[tab.key] ?? 0);
            const isActive = activeTab === tab.key;
            return (
              <Link
                key={tab.key}
                href={`/dashboard/admin/jobs?status=${tab.key}`}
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

      {jobs.length === 0 ? (
        <EmptyState
          icon="✅"
          title={
            activeTab === "pending"
              ? "No pending jobs"
              : `No ${activeTab === "all" ? "" : activeTab.replace("_", " ") + " "}jobs`
          }
          description={
            activeTab === "pending"
              ? "All caught up — no jobs awaiting review."
              : "Try a different tab to see more jobs."
          }
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6 flex flex-col md:flex-row gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <JobStatusBadge status={job.status} />
                  <span className="text-xs text-text-muted">
                    Posted{" "}
                    {new Date(job.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <Link
                  href={`/dashboard/jobs/${job.id}`}
                  className="font-display text-lg font-semibold hover:text-aqua transition-colors"
                >
                  {job.title}
                </Link>
                <p className="mt-1 text-sm text-text-secondary line-clamp-2">
                  {job.description}
                </p>
                <div className="mt-2 text-xs text-text-muted">
                  {SCOPE_LABELS[job.scope]} &bull; {job.location_city},{" "}
                  {job.location_state}
                </div>
                {job.rejection_reason && (
                  <div className="mt-2 text-xs text-red-500 bg-red-500/5 border border-red-500/20 rounded px-3 py-1.5">
                    Rejection reason: {job.rejection_reason}
                  </div>
                )}
              </div>
              <div className="md:w-48 flex-shrink-0 flex flex-col justify-center gap-2">
                {job.status === "pending" ? (
                  <JobAdminActions jobId={job.id} />
                ) : (
                  <Link
                    href={`/dashboard/jobs/${job.id}`}
                    className="text-center px-4 py-2 border border-border text-text-primary font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-bg-secondary transition-colors"
                  >
                    View Details
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
