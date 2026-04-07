'use client';

import { useTransition } from 'react';
import { deleteCertification } from '@/lib/profile/actions';
import type { Certification } from '@/lib/profile/types';

function expiryStatus(expiry: string | null): 'expired' | 'expiring' | 'ok' | null {
  if (!expiry) return null;
  const days = (new Date(expiry).getTime() - Date.now()) / 86400000;
  if (days < 0) return 'expired';
  if (days < 90) return 'expiring';
  return 'ok';
}

export function CertificationCard({ cert, readOnly = false }: { cert: Certification; readOnly?: boolean }) {
  const [isPending, startTransition] = useTransition();
  const status = expiryStatus(cert.expiry_date);

  return (
    <div className="flex items-start justify-between gap-4 p-4 bg-bg-secondary border border-border rounded-lg">
      <div className="flex-1 min-w-0">
        <p className="font-display text-sm font-semibold text-text-primary">{cert.name}</p>
        {cert.issuing_authority && (
          <p className="text-xs text-text-muted mt-0.5">{cert.issuing_authority}</p>
        )}
        <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-text-muted">
          {cert.issue_date && <span>Issued {new Date(cert.issue_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>}
          {cert.expiry_date && (
            <span className={
              status === 'expired' ? 'text-red-400' :
              status === 'expiring' ? 'text-amber-400' : ''
            }>
              Expires {new Date(cert.expiry_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              {status === 'expired' && ' — Expired'}
              {status === 'expiring' && ' — Expiring soon'}
            </span>
          )}
        </div>
        {cert.file_name && (
          <p className="text-xs text-aqua mt-1">📎 {cert.file_name}</p>
        )}
      </div>
      {!readOnly && (
        <button
          type="button"
          onClick={() => startTransition(() => deleteCertification(cert.id))}
          disabled={isPending}
          className="text-xs text-text-muted hover:text-red-400 transition-colors disabled:opacity-50 shrink-0"
        >
          {isPending ? 'Removing…' : 'Remove'}
        </button>
      )}
    </div>
  );
}
