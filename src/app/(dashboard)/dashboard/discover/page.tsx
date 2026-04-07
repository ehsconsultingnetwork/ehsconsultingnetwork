import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getAvailableJobs } from "@/lib/jobs/queries";
import { JobCard } from "@/components/jobs/job-card";
import { EmptyState } from "@/components/jobs/empty-state";
import { SCOPE_LABELS, US_STATES } from "@/lib/jobs/constants";
import type { JobScope, JobFilters } from "@/lib/jobs/types";
import { getConsultantProfile } from '@/lib/profile/queries';
import { ApprovalStatusBanner } from '@/components/profile/approval-status-banner';

export const metadata = {
  title: "Discover Jobs — EHSCN Dashboard",
};

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string; state?: string; search?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const role = user.user_metadata?.role || "client";
  if (role === "client") redirect("/dashboard/jobs");

  const consultantProfileData = await getConsultantProfile(user.id);
  const isApproved = consultantProfileData?.approval_status === 'approved';

  const filters: JobFilters = {
    scope: params.scope as JobScope | undefined,
    state: params.state,
    search: params.search,
  };

  const jobs = await getAvailableJobs(filters, user.id);
  const hasFilters = !!(params.scope || params.state || params.search);

  return (
    <div className="max-w-[var(--width-max)] mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">
          Discover <span className="gradient-text">Jobs</span>
        </h1>
        <p className="mt-2 text-text-secondary">
          Browse available EHS opportunities matching your expertise.
        </p>
      </div>

      {!isApproved && (
        <div className="mb-6">
          <ApprovalStatusBanner
            status={consultantProfileData?.approval_status ?? 'not_submitted'}
            rejectionReason={consultantProfileData?.rejection_reason}
            canSubmit={false}
            incompleteSections={[]}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
        {/* Filters sidebar */}
        <aside className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6 h-fit lg:sticky lg:top-24">
          <form method="GET" className="space-y-6">
            <div>
              <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">
                Search
              </label>
              <input
                type="text"
                name="search"
                defaultValue={params.search || ""}
                placeholder="Keywords..."
                className="w-full px-4 py-2.5 bg-bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:border-aqua focus:shadow-[0_0_0_3px_rgba(54,198,170,0.08)]"
              />
            </div>

            <div>
              <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">
                Scope of Service
              </label>
              <select
                name="scope"
                defaultValue={params.scope || ""}
                className="w-full px-4 py-2.5 bg-bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:border-aqua"
              >
                <option value="">All scopes</option>
                {Object.entries(SCOPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">
                State
              </label>
              <select
                name="state"
                defaultValue={params.state || ""}
                className="w-full px-4 py-2.5 bg-bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:border-aqua"
              >
                <option value="">All states</option>
                {US_STATES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="submit"
                className="w-full px-4 py-2.5 bg-aqua text-white font-display font-semibold text-sm rounded-[var(--radius-default)] hover:bg-aqua-bright transition-colors"
              >
                Apply Filters
              </button>
              {hasFilters && (
                <Link
                  href="/dashboard/discover"
                  className="block w-full text-center px-4 py-2.5 border border-border text-text-muted font-display font-semibold text-sm rounded-[var(--radius-default)] hover:bg-bg-secondary transition-colors"
                >
                  Clear Filters
                </Link>
              )}
            </div>
          </form>
        </aside>

        {/* Jobs grid */}
        <div>
          <div className="mb-4 text-sm text-text-muted">
            {jobs.length} {jobs.length === 1 ? "job" : "jobs"} available
          </div>
          {jobs.length === 0 ? (
            <EmptyState
              icon="🔍"
              title={hasFilters ? "No matches" : "No jobs available yet"}
              description={
                hasFilters
                  ? "Try adjusting your filters to see more opportunities."
                  : "Check back soon — new jobs are posted regularly."
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
