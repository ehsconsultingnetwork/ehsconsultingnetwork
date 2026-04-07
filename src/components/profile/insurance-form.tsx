'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { upsertInsurance } from '@/lib/profile/actions';
import { FileUpload } from './file-upload';
import type { Insurance } from '@/lib/profile/types';

export function InsuranceForm({ insurance }: { insurance: Insurance | null }) {
  const router = useRouter();
  const [hasPL, setHasPL] = useState(insurance?.has_professional_liability ?? false);
  const [hasGL, setHasGL] = useState(insurance?.has_general_liability ?? false);
  const [hasWC, setHasWC] = useState(insurance?.has_workers_comp ?? false);
  const [plCertUrl, setPlCertUrl] = useState(insurance?.pl_certificate_url ?? '');
  const [plCertName, setPlCertName] = useState(insurance?.pl_certificate_name ?? '');
  const [glCertUrl, setGlCertUrl] = useState(insurance?.gl_certificate_url ?? '');
  const [glCertName, setGlCertName] = useState(insurance?.gl_certificate_name ?? '');
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    startTransition(async () => {
      await upsertInsurance({
        has_professional_liability: hasPL,
        pl_provider: fd.get('pl_provider') as string | null || null,
        pl_policy_number: fd.get('pl_policy_number') as string | null || null,
        pl_coverage_amount: fd.get('pl_coverage_amount') ? Number(fd.get('pl_coverage_amount')) : null,
        pl_certificate_url: plCertUrl || null,
        pl_certificate_name: plCertName || null,
        has_general_liability: hasGL,
        gl_provider: fd.get('gl_provider') as string | null || null,
        gl_policy_number: fd.get('gl_policy_number') as string | null || null,
        gl_coverage_amount: fd.get('gl_coverage_amount') ? Number(fd.get('gl_coverage_amount')) : null,
        gl_certificate_url: glCertUrl || null,
        gl_certificate_name: glCertName || null,
        has_workers_comp: hasWC,
      });
      setSaved(true);
      setTimeout(() => router.push('/dashboard/profile'), 800);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Professional Liability */}
      <div className="space-y-3">
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={hasPL} onChange={(e) => setHasPL(e.target.checked)} className="w-4 h-4 accent-aqua" />
          <span className="font-display text-sm font-semibold text-text-primary">Professional Liability Insurance</span>
        </label>
        {hasPL && (
          <div className="ml-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input name="pl_provider" defaultValue={insurance?.pl_provider ?? ''} placeholder="Provider name" className="px-4 py-2.5 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua" />
            <input name="pl_policy_number" defaultValue={insurance?.pl_policy_number ?? ''} placeholder="Policy number" className="px-4 py-2.5 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua" />
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-sm">$</span>
              <input name="pl_coverage_amount" type="number" defaultValue={insurance?.pl_coverage_amount ?? ''} placeholder="Coverage amount" className="w-full pl-8 pr-4 py-2.5 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua" />
            </div>
            <div>
              {plCertName ? (
                <div className="flex items-center gap-2 text-sm text-aqua">
                  <span>📎 {plCertName}</span>
                  <button type="button" onClick={() => { setPlCertUrl(''); setPlCertName(''); }} className="text-text-muted hover:text-red-400 text-xs">Remove</button>
                </div>
              ) : (
                <FileUpload folder="insurance" label="Upload certificate" onUpload={(url, name) => { setPlCertUrl(url); setPlCertName(name); }} />
              )}
            </div>
          </div>
        )}
      </div>

      {/* General Liability */}
      <div className="space-y-3">
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={hasGL} onChange={(e) => setHasGL(e.target.checked)} className="w-4 h-4 accent-aqua" />
          <span className="font-display text-sm font-semibold text-text-primary">General Liability Insurance</span>
        </label>
        {hasGL && (
          <div className="ml-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input name="gl_provider" defaultValue={insurance?.gl_provider ?? ''} placeholder="Provider name" className="px-4 py-2.5 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua" />
            <input name="gl_policy_number" defaultValue={insurance?.gl_policy_number ?? ''} placeholder="Policy number" className="px-4 py-2.5 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua" />
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-sm">$</span>
              <input name="gl_coverage_amount" type="number" defaultValue={insurance?.gl_coverage_amount ?? ''} placeholder="Coverage amount" className="w-full pl-8 pr-4 py-2.5 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua" />
            </div>
            <div>
              {glCertName ? (
                <div className="flex items-center gap-2 text-sm text-aqua">
                  <span>📎 {glCertName}</span>
                  <button type="button" onClick={() => { setGlCertUrl(''); setGlCertName(''); }} className="text-text-muted hover:text-red-400 text-xs">Remove</button>
                </div>
              ) : (
                <FileUpload folder="insurance" label="Upload certificate" onUpload={(url, name) => { setGlCertUrl(url); setGlCertName(name); }} />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Workers Comp */}
      <label className="flex items-center gap-3 cursor-pointer">
        <input type="checkbox" checked={hasWC} onChange={(e) => setHasWC(e.target.checked)} className="w-4 h-4 accent-aqua" />
        <span className="font-display text-sm font-semibold text-text-primary">Workers Compensation Coverage</span>
      </label>

      <button
        type="submit"
        disabled={isPending}
        className="px-6 py-2.5 bg-aqua text-white font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-aqua-bright disabled:opacity-50 transition-colors"
      >
        {saved ? 'Saved ✓' : isPending ? 'Saving…' : 'Save Insurance'}
      </button>
    </form>
  );
}
