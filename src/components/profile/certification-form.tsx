'use client';

import { useActionState, useState } from 'react';
import { addCertification } from '@/lib/profile/actions';
import { FileUpload } from './file-upload';

export function CertificationForm() {
  const [open, setOpen] = useState(false);
  const [fileUrl, setFileUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [state, formAction, pending] = useActionState(
    async (_prev: { error?: string }, formData: FormData) => {
      try {
        formData.set('file_url', fileUrl);
        formData.set('file_name', fileName);
        await addCertification(formData);
        setOpen(false);
        setFileUrl('');
        setFileName('');
        return {};
      } catch (e) {
        return { error: (e as Error).message };
      }
    },
    {},
  );

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 border border-dashed border-border rounded-lg text-sm font-display font-medium text-text-muted hover:border-aqua hover:text-aqua transition-colors"
      >
        + Add Certification
      </button>
    );
  }

  return (
    <form action={formAction} className="p-4 bg-bg-secondary border border-border rounded-lg space-y-4">
      <h3 className="font-display text-sm font-semibold text-text-primary">New Certification</h3>

      <div>
        <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-1">
          Certification Name *
        </label>
        <input
          name="name"
          required
          placeholder="e.g. CSP, CHMM, OSHA 30"
          className="w-full px-4 py-2.5 bg-bg-card border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-1">
            Issuing Authority
          </label>
          <input
            name="issuing_authority"
            placeholder="e.g. BCSP"
            className="w-full px-4 py-2.5 bg-bg-card border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua"
          />
        </div>
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-1">
            Issue Date
          </label>
          <input
            name="issue_date"
            type="date"
            className="w-full px-4 py-2.5 bg-bg-card border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua"
          />
        </div>
      </div>

      <div>
        <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-1">
          Expiry Date
        </label>
        <input
          name="expiry_date"
          type="date"
          className="w-full px-4 py-2.5 bg-bg-card border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua"
        />
      </div>

      <div>
        <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-1">
          Certificate File
        </label>
        {fileName ? (
          <div className="flex items-center gap-2 text-sm text-aqua">
            <span>📎 {fileName}</span>
            <button type="button" onClick={() => { setFileUrl(''); setFileName(''); }} className="text-text-muted hover:text-red-400 text-xs">Remove</button>
          </div>
        ) : (
          <FileUpload
            folder="certifications"
            label="Upload certificate"
            onUpload={(url, name) => { setFileUrl(url); setFileName(name); }}
          />
        )}
      </div>

      {state.error && <p className="text-xs text-red-500">{state.error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="px-5 py-2 bg-aqua text-white font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-aqua-bright disabled:opacity-50 transition-colors"
        >
          {pending ? 'Saving…' : 'Save Certification'}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-5 py-2 border border-border text-text-muted font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-bg-card transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
