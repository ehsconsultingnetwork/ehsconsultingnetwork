'use client';

import { useState } from 'react';
import { INDUSTRIES } from '@/lib/profile/types';

interface Props {
  selected: string[];
  onChange?: (selected: string[]) => void;
  readOnly?: boolean;
}

export function IndustriesMultiSelect({ selected, onChange, readOnly = false }: Props) {
  const [value, setValue] = useState(selected);

  function toggle(industry: string) {
    if (readOnly) return;
    const next = value.includes(industry)
      ? value.filter((i) => i !== industry)
      : [...value, industry];
    setValue(next);
    onChange?.(next);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {/* Hidden inputs for form submission */}
      {value.map((v) => (
        <input key={v} type="hidden" name="industries_served" value={v} />
      ))}
      {INDUSTRIES.map((industry) => {
        const active = value.includes(industry);
        return (
          <button
            key={industry}
            type="button"
            onClick={() => toggle(industry)}
            disabled={readOnly}
            className={`px-3 py-1.5 rounded-full border text-sm font-display font-medium transition-colors ${
              active
                ? 'border-aqua bg-aqua/10 text-aqua'
                : 'border-border text-text-muted hover:border-border-hover hover:text-text-primary'
            } disabled:pointer-events-none`}
          >
            {industry}
          </button>
        );
      })}
    </div>
  );
}
