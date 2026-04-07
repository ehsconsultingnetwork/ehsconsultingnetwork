import { STATUS_LABELS, STATUS_COLORS } from '@/lib/jobs/constants';
import type { JobStatus } from '@/lib/jobs/types';

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full border font-display text-[0.65rem] font-bold uppercase tracking-wider ${STATUS_COLORS[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
