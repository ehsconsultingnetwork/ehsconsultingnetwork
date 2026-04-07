import Link from 'next/link';
import { EXPERTISE_FLAGS } from '@/lib/profile/types';
import type { ConsultantWithProfile } from '@/lib/admin/consultant-queries';

export function ConsultantCard({ consultant }: { consultant: ConsultantWithProfile }) {
  const cp = consultant.consultant_profiles;
  const activeFlags = cp
    ? EXPERTISE_FLAGS.filter((f) => (cp as unknown as Record<string, unknown>)[f.key] === true).slice(0, 4)
    : [];

  return (
    <Link
      href={`/dashboard/admin/consultants/${consultant.id}`}
      className="block bg-bg-card border border-border rounded-[var(--radius-lg)] p-6 hover:border-border-hover hover:shadow-[0_0_24px_var(--color-glow)] transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <p className="font-display text-base font-semibold text-text-primary">
            {consultant.full_name ?? 'Unnamed Consultant'}
          </p>
          {consultant.company && (
            <p className="text-xs text-text-muted mt-0.5">{consultant.company}</p>
          )}
        </div>
        {cp?.submitted_at && (
          <p className="text-xs text-text-muted shrink-0">
            Submitted {new Date(cp.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
        )}
      </div>

      {activeFlags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {activeFlags.map((f) => (
            <span key={f.key} className="px-2 py-0.5 rounded-full bg-aqua/10 border border-aqua/20 text-xs text-aqua font-display">
              {f.label}
            </span>
          ))}
          {cp && EXPERTISE_FLAGS.filter((f) => (cp as unknown as Record<string, unknown>)[f.key] === true).length > 4 && (
            <span className="text-xs text-text-muted self-center">+more</span>
          )}
        </div>
      )}

      <div className="flex gap-4 text-xs text-text-muted">
        {cp && (
          <>
            <span>{EXPERTISE_FLAGS.filter((f) => (cp as unknown as Record<string, unknown>)[f.key]).length} expertise areas</span>
            {((cp as unknown as Record<string, unknown>).has_professional_liability || (cp as unknown as Record<string, unknown>).has_general_liability) && <span>✓ Insurance on file</span>}
          </>
        )}
      </div>
    </Link>
  );
}
