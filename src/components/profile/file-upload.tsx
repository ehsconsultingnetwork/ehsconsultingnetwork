'use client';

import { useState, useRef } from 'react';
import { getUploadUrl } from '@/lib/profile/actions';

interface Props {
  folder: string; // e.g. 'certifications' or 'insurance'
  onUpload: (url: string, fileName: string, storagePath: string) => void;
  accept?: string;
  label?: string;
}

export function FileUpload({ folder, onUpload, accept = '.pdf,.jpg,.jpeg,.png', label = 'Upload file' }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const path = `${folder}/${Date.now()}-${file.name}`;
      const { signedUrl, path: storagePath } = await getUploadUrl(path, file.type);

      const res = await fetch(signedUrl, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      });

      if (!res.ok) throw new Error('Upload failed');

      onUpload(storagePath, file.name, storagePath);
    } catch (err) {
      setError('Upload failed. Please try again.');
      console.error(err);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex items-center gap-2 px-4 py-2 border border-border rounded-[var(--radius-default)] text-sm font-display font-medium text-text-secondary hover:border-border-hover hover:text-text-primary transition-colors disabled:opacity-50"
      >
        {uploading ? 'Uploading…' : label}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
