import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getDemoStep } from '@/components/demo/demo-steps';
import { DemoShell } from '@/components/demo/demo-shell';
import { JobIntakePage } from '@/components/jobs/job-intake-page';
import { DemoJobDetail } from '@/components/demo/demo-job-detail';
import { DemoBidsList } from '@/components/demo/demo-bids-list';
import { getJob } from '@/lib/jobs/queries';
import { getBidsForJob } from '@/lib/bids/queries';
import { autoApproveJobForDemo } from './actions';

export default async function DemoStepPage({
  params,
  searchParams,
}: {
  params: Promise<{ step: string }>;
  searchParams: Promise<{ job?: string }>;
}) {
  const { step: stepStr } = await params;
  const { job: jobId } = await searchParams;
  const step = parseInt(stepStr, 10);

  // Validate step
  const stepConfig = getDemoStep(step);
  if (!stepConfig || isNaN(step)) redirect('/demo/start');

  // Must be logged in
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/demo/start');

  // Steps 3-5 require a job ID
  if (step >= 3 && !jobId) redirect('/demo/step/2');

  // Step 3: auto-approve so consultants can see the job in step 4
  if (step === 3 && jobId) {
    await autoApproveJobForDemo(jobId);
  }

  // Fetch job for steps 3-5
  const job = jobId ? await getJob(jobId) : null;
  if (step >= 3 && !job) redirect('/demo/step/2');

  // Fetch bids for step 5, mapped to the shape DemoBidsList expects
  const rawBids = step === 5 && jobId ? await getBidsForJob(jobId) : [];
  const bids = rawBids.map((b) => ({
    id: b.id,
    amount: b.amount,
    cover_message: b.cover_message,
    proposed_start_date: b.proposed_start_date,
    consultant: b.profiles
      ? { full_name: b.profiles.full_name ?? 'EHS Consultant', company: b.profiles.company }
      : null,
  }));

  return (
    <DemoShell stepConfig={stepConfig} jobId={jobId}>
      {/* Step 2 — AI Job Intake */}
      {step === 2 && (
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold">
              Post a <span className="gradient-text">New Job</span>
            </h1>
            <p className="mt-2 text-text-secondary">
              Chat with our AI assistant — it&rsquo;ll fill the form as you describe your project.
            </p>
          </div>
          <JobIntakePage
            postSubmitRedirect={(id) => `/demo/step/3?job=${id}`}
          />
        </div>
      )}

      {/* Step 3 — Job posted, client view */}
      {step === 3 && job && (
        <DemoJobDetail job={job} role="client" />
      )}

      {/* Step 4 — Consultant view with bid form */}
      {step === 4 && job && (
        <DemoJobDetail
          job={job}
          role="consultant"
          postBidRedirect={(bidId) => `/demo/step/5?job=${jobId}&bid=${bidId}`}
        />
      )}

      {/* Step 5 — Client accepts bid */}
      {step === 5 && job && (
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="mt-4 mb-8">
            <h1 className="font-display text-3xl font-bold text-text-primary">
              {job.title}
            </h1>
            <p className="mt-2 text-text-secondary">
              You have {bids.length} bid{bids.length !== 1 ? 's' : ''} — review and accept.
            </p>
          </div>
          <DemoBidsList
            bids={bids}
            jobId={jobId!}
            canAccept={job.status === 'approved'}
          />
        </div>
      )}
    </DemoShell>
  );
}
