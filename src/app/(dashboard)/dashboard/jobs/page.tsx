import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getClientJobs, getClientJobCounts } from "@/lib/jobs/queries";
import { JobCard } from "@/components/jobs/job-card";
import { EmptyState } from "@/components/jobs/empty-state";
import type { JobStatus } from "@/lib/jobs/types";

const TABS: { key: JobStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
  { key: "closed", label: "Closed" },
];

export const metadata = {
  title: "My Jobs — EHSCN Dashboard",
};

export default async function MyJobsPage({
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

  const activeTab = (status as JobStatus) || undefined;
  const [jobs, counts] = await Promise.all([
    getClientJobs(user.id, activeTab),
    getClientJobCounts(user.id),
  ]);

  return (
    <div className="max-w-[var(--width-max)] mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">
            My <span className="gradient-text">Jobs</span>
          </h1>
          <p className="mt-2 text-text-secondary">
            Manage your EHS job postings
          </p>
        </div>
        <Link
          href="/dashboard/jobs/new"
          className="inline-flex items-center gap-2 px-6 py-3 bg-amber text-white font-display font-semibold text-sm rounded-[var(--radius-default)] shadow-[0_4px_20px_rgba(212,127,46,0.3)] hover:bg-amber-bright hover:-translate-y-0.5 transition-all duration-200"
        >
          Post a Job <span aria-hidden>→</span>
        </Link>
      </div>

      {/* Status tabs */}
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
                    ? "/dashboard/jobs"
                    : `/dashboard/jobs?status=${tab.key}`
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

      {/* Jobs grid or empty state */}
      {jobs.length === 0 ? (
        <EmptyState
          icon="📋"
          title={
            activeTab
              ? `No ${activeTab.replace("_", " ")} jobs`
              : "No jobs yet"
          }
          description={
            activeTab
              ? "Try a different filter or post a new job."
              : "Post your first job to get matched with vetted EHS professionals."
          }
          ctaLabel="Post a Job"
          ctaHref="/dashboard/jobs/new"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
