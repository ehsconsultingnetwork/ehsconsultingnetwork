'use client';

import { useTransition } from 'react';
import { submitForReview, resubmitForReview } from '@/lib/profile/actions';
import type { ApprovalStatus } from '@/lib/profile/types';

interface Props {
  status: ApprovalStatus;
  rejectionReason?: string | null;
  canSubmit: boolean;
  incompleteSections: string[];
}

export function ApprovalStatusBanner({ status, rejectionReason, canSubmit, incompleteSections }: Props) {
  const [isPending, startTransition] = useTransition();

  if (status === 'approved') {
    return (
      <div className="flex items-center gap-3 px-5 py-4 rounded-[var(--radius-lg)] bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-sm font-display font-medium">
        <span>✓</span>
        <span>Approved — you can browse and bid on jobs.</span>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="flex items-center gap-3 px-5 py-4 rounded-[var(--radius-lg)] bg-blue-950/40 border border-blue-500/30 text-blue-400 text-sm font-display font-medium">
        <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
        <span>Your profile is under review. We&rsquo;ll notify you once approved.</span>
      </div>
    );
  }

  if (status === 'rejected') {
    return (
      <div className="flex flex-col gap-3 px-5 py-4 rounded-[var(--radius-lg)] bg-red-950/40 border border-red-500/30">
        <p className="text-sm font-display font-medium text-red-400">
          Your application needs updates
        </p>
        {rejectionReason && (
          <p className="text-sm text-text-secondary">{rejectionReason}</p>
        )}
        <button
          onClick={() => startTransition(() => resubmitForReview())}
          disabled={isPending || !canSubmit}
          className="self-start px-4 py-2 bg-red-500 text-white font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-red-600 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Submitting…' : 'Resubmit for Review'}
        </button>
      </div>
    );
  }

  // not_submitted
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 px-5 py-4 rounded-[var(--radius-lg)] bg-amber-950/40 border border-amber-500/30">
      <div className="flex-1">
        <p className="text-sm font-display font-medium text-amber-400">
          Complete your profile to unlock job bidding
        </p>
        {incompleteSections.length > 0 && (
          <p className="text-xs text-text-muted mt-1">
            Still needed: {incompleteSections.join(', ')}
          </p>
        )}
      </div>
      {canSubmit && (
        <button
          onClick={() => startTransition(() => submitForReview())}
          disabled={isPending}
          className="shrink-0 px-5 py-2.5 bg-amber-500 text-white font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-amber-400 disabled:opacity-50 transition-all duration-200"
        >
          {isPending ? 'Submitting…' : 'Submit for Review'}
        </button>
      )}
    </div>
  );
}
