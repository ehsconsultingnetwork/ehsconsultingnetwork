'use client';

import { useState } from 'react';
import { upsertInsurance, getUploadUrl, saveOnboardingStep } from '@/lib/profile/actions';

const RECLAIM_URL = process.env.NEXT_PUBLIC_RECLAIM_BOOKING_URL ?? 'https://app.reclaim.ai/m/ehscn/intro';

export function StepDocuments() {
  const [hasGL, setHasGL] = useState(false);
  const [hasPL, setHasPL] = useState(false);
  const [hasWC, setHasWC] = useState(false);
  const [glFile, setGlFile] = useState<File | null>(null);
  const [plFile, setPlFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setUploading(true);

    try {
      const insuranceData: Record<string, unknown> = {
        has_general_liability: hasGL,
        has_professional_liability: hasPL,
        has_workers_comp: hasWC,
      };

      if (glFile && hasGL) {
        const { signedUrl, path } = await getUploadUrl(`insurance/gl-cert-${Date.now()}.pdf`, glFile.type);
        const res = await fetch(signedUrl, { method: 'PUT', body: glFile, headers: { 'Content-Type': glFile.type } });
        if (!res.ok) throw new Error('Failed to upload General Liability certificate. Please try again.');
        insuranceData.gl_certificate_url = path;
        insuranceData.gl_certificate_name = glFile.name;
      }

      if (plFile && hasPL) {
        const { signedUrl, path } = await getUploadUrl(`insurance/pl-cert-${Date.now()}.pdf`, plFile.type);
        const res = await fetch(signedUrl, { method: 'PUT', body: plFile, headers: { 'Content-Type': plFile.type } });
        if (!res.ok) throw new Error('Failed to upload Professional Liability certificate. Please try again.');
        insuranceData.pl_certificate_url = path;
        insuranceData.pl_certificate_name = plFile.name;
      }

      await upsertInsurance(insuranceData);
      await saveOnboardingStep(3, {});
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  if (done) {
    return (
      <div className="text-center space-y-6 py-8">
        <div className="text-5xl">✅</div>
        <h2 className="font-display text-2xl font-bold text-text-primary">
          Documents received — you're all set!
        </h2>
        <p className="text-text-muted font-body text-sm max-w-sm mx-auto">
          We'll review your documents within 1 business day. In the meantime, explore jobs or book an intro call with the EHSCN team.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="/dashboard/discover"
            className="px-6 py-3 bg-aqua text-bg-primary font-display font-semibold text-sm rounded-lg hover:bg-aqua-light transition-colors"
          >
            Browse Jobs →
          </a>
          <a
            href={RECLAIM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 border border-border text-text-secondary font-display font-medium text-sm rounded-lg hover:border-aqua/40 transition-colors"
          >
            Book a 15-min Intro Call
          </a>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary mb-1">
        Upload your <span className="gradient-text">insurance documents</span>
      </h2>
      <p className="text-sm text-text-muted font-body mb-6">
        Upload your current certificates of insurance. This is the last step before your account is reviewed.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6 bg-bg-secondary border border-border rounded-2xl p-6">
        {error && (
          <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-3 font-body">
            {error}
          </p>
        )}

        {/* General Liability */}
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={hasGL} onChange={(e) => setHasGL(e.target.checked)}
              className="w-4 h-4 rounded accent-aqua" />
            <span className="font-display font-medium text-text-primary text-sm">General Liability Insurance</span>
          </label>
          {hasGL && (
            <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => setGlFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-text-muted file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-aqua/10 file:text-aqua file:font-display file:font-medium file:text-xs cursor-pointer" />
          )}
        </div>

        {/* Professional Liability */}
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={hasPL} onChange={(e) => setHasPL(e.target.checked)}
              className="w-4 h-4 rounded accent-aqua" />
            <span className="font-display font-medium text-text-primary text-sm">Professional Liability (E&O) Insurance</span>
          </label>
          {hasPL && (
            <input type="file" accept=".pdf,.jpg,.png" onChange={(e) => setPlFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-text-muted file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-aqua/10 file:text-aqua file:font-display file:font-medium file:text-xs cursor-pointer" />
          )}
        </div>

        {/* Workers Comp */}
        <div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={hasWC} onChange={(e) => setHasWC(e.target.checked)}
              className="w-4 h-4 rounded accent-aqua" />
            <span className="font-display font-medium text-text-primary text-sm">Workers Compensation Insurance</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={uploading || (!hasGL && !hasPL && !hasWC)}
          className="w-full py-3 px-6 bg-aqua text-bg-primary font-display font-semibold text-sm rounded-lg hover:bg-aqua-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? 'Uploading…' : 'Submit Documents'}
        </button>

        <p className="text-xs text-text-muted text-center font-body">
          Don't have your certificates handy?{' '}
          <a href="/dashboard/discover" className="text-aqua hover:underline">Skip for now and browse jobs</a>
        </p>
      </form>
    </div>
  );
}
