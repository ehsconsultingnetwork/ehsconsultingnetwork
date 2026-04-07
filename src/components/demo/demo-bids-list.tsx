'use client';

import { useRouter } from 'next/navigation';
import { BidActions } from '@/components/bids/bid-actions';

interface DemoBid {
  id: string;
  amount: number;
  cover_message: string;
  proposed_start_date: string | null;
  consultant: { full_name: string; company: string | null } | null;
}

interface DemoBidsListProps {
  bids: DemoBid[];
  jobId: string;
  canAccept: boolean;
}

export function DemoBidsList({ bids, jobId, canAccept }: DemoBidsListProps) {
  const router = useRouter();

  if (bids.length === 0) {
    return (
      <div className="bg-bg-card border border-border rounded-lg p-8 text-center">
        <div className="text-4xl mb-3">📭</div>
        <p className="text-text-secondary text-sm">No bids yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="font-display text-lg font-semibold text-text-primary">
        Bids ({bids.length})
      </h2>
      {bids.map((bid) => (
        <div
          key={bid.id}
          className="bg-bg-card border border-border rounded-lg p-6 space-y-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display font-semibold text-text-primary">
                {bid.consultant?.full_name ?? 'EHS Consultant'}
              </p>
              {bid.consultant?.company && (
                <p className="text-sm text-text-muted">{bid.consultant.company}</p>
              )}
            </div>
            <p className="font-display text-xl font-bold text-aqua">
              ${bid.amount.toLocaleString()}
            </p>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">{bid.cover_message}</p>
          {canAccept && (
            <BidActions
              bidId={bid.id}
              onAccepted={() => router.push(`/demo/summary?job=${jobId}`)}
            />
          )}
        </div>
      ))}
    </div>
  );
}
