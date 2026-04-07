import Link from 'next/link';
import { JobStatusBadge } from './job-status-badge';
import { SCOPE_LABELS } from '@/lib/jobs/constants';
import type { Job } from '@/lib/jobs/types';

function formatDate(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatBudget(min: number | null, max: number | null, type: string | null): string | null {
  if (!min && !max) return null;
  const fmt = (n: number) => `$${n.toLocaleString()}`;
  const suffix = type === 'hourly' ? '/hr' : '';
  if (min && max && min !== max) return `${fmt(min)} – ${fmt(max)}${suffix}`;
  return `${fmt(min || max || 0)}${suffix}`;
}

export function JobCard({ job }: { job: Job }) {
  const budget = formatBudget(job.budget_min, job.budget_max, job.budget_type);
  return (
    <Link
      href={`/dashboard/jobs/${job.id}`}
      className="block bg-bg-card border border-border rounded-[var(--radius-lg)] p-6 hover:border-border-hover hover:shadow-[0_0_30px_var(--color-glow)] transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <h3 className="font-display text-lg font-semibold text-text-primary line-clamp-2">
          {job.title}
        </h3>
        <JobStatusBadge status={job.status} />
      </div>

      <p className="text-sm text-text-secondary line-clamp-2 mb-4">{job.description}</p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-text-muted">
        <span className="font-display font-semibold text-aqua">
          {SCOPE_LABELS[job.scope]}
        </span>
        <span>📍 {job.location_city}, {job.location_state}</span>
        {budget && <span className="font-semibold">{budget}</span>}
        <span>Posted {formatDate(job.created_at)}</span>
      </div>

      {(job.view_count > 0 || job.proposals_count > 0) && (
        <div className="mt-3 pt-3 border-t border-border flex gap-4 text-[0.7rem] text-text-muted">
          {job.view_count > 0 && <span>👁 {job.view_count} views</span>}
          {job.proposals_count > 0 && <span>💼 {job.proposals_count} bids</span>}
        </div>
      )}
    </Link>
  );
}
