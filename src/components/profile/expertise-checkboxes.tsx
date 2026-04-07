import { EXPERTISE_FLAGS } from '@/lib/profile/types';
import type { ConsultantProfile } from '@/lib/profile/types';

interface Props {
  profile: Partial<ConsultantProfile>;
  readOnly?: boolean;
}

const GROUPS = ['Regulations', 'Disciplines', 'Services'] as const;

export function ExpertiseCheckboxes({ profile, readOnly = false }: Props) {
  return (
    <div className="space-y-5">
      {GROUPS.map((group) => (
        <div key={group}>
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-text-muted mb-3">
            {group}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {EXPERTISE_FLAGS.filter((f) => f.group === group).map((flag) => {
              const checked = !!(profile as Record<string, unknown>)[flag.key];
              return (
                <label
                  key={flag.key}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                    checked
                      ? 'border-aqua/40 bg-aqua/5 text-text-primary'
                      : 'border-border text-text-secondary hover:border-border-hover'
                  } ${readOnly ? 'pointer-events-none' : ''}`}
                >
                  <input
                    type="checkbox"
                    name={flag.key}
                    defaultChecked={checked}
                    disabled={readOnly}
                    className="w-4 h-4 accent-aqua"
                  />
                  <span className="text-sm font-body">{flag.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
