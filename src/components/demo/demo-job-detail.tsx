// src/components/demo/demo-job-detail.tsx
import { SCOPE_LABELS } from '@/lib/jobs/constants';
import { JobBidsList } from '@/components/bids/job-bids-list';
import { BidForm } from '@/components/bids/bid-form';
import type { Job } from '@/lib/jobs/types';

interface DemoJobDetailProps {
  job: Job;
  role: 'client' | 'consultant';
  /** Only used when role === 'consultant' */
  postBidRedirect?: (bidId: string) => string;
}

export function DemoJobDetail({ job, role, postBidRedirect }: DemoJobDetailProps) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mt-4 mb-8">
        <span className="inline-flex px-3 py-1 rounded-full bg-aqua/10 text-aqua text-xs font-display font-semibold uppercase tracking-wider">
          {job.status}
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-text-primary">
          {job.title}
        </h1>
        <p className="mt-2 text-text-secondary">
          {SCOPE_LABELS[job.scope]} &bull; {job.location_city},{' '}
          {job.location_state}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-bg-card border border-border rounded-lg p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-text-muted mb-3">
              Description
            </h2>
            <p className="text-text-primary whitespace-pre-wrap leading-relaxed">
              {job.description}
            </p>
          </section>

          {role === 'client' && (
            <JobBidsList jobId={job.id} jobStatus={job.status} />
          )}
        </div>

        {/* Details sidebar */}
        <div className="space-y-6">
          <section className="bg-bg-card border border-border rounded-lg p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-text-muted mb-4">
              Details
            </h2>
            <dl className="space-y-3 text-sm">
              {job.start_date && (
                <div>
                  <dt className="text-text-muted">Start Date</dt>
                  <dd className="font-medium mt-0.5">
                    {new Date(job.start_date).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </dd>
                </div>
              )}
              {job.estimated_duration && (
                <div>
                  <dt className="text-text-muted">Duration</dt>
                  <dd className="font-medium mt-0.5">{job.estimated_duration}</dd>
                </div>
              )}
              {job.budget_min && (
                <div>
                  <dt className="text-text-muted">Budget</dt>
                  <dd className="font-medium mt-0.5">
                    ${job.budget_min.toLocaleString()}
                    {job.budget_type === 'hourly' && '/hr'}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {role === 'consultant' && job.status === 'approved' && (
            <section className="bg-bg-card border border-border rounded-lg p-6">
              <BidForm
                jobId={job.id}
                jobTitle={job.title}
                postSubmitRedirect={postBidRedirect}
              />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
