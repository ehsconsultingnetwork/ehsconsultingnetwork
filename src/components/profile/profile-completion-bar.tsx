import type { ProfileCompletion } from '@/lib/profile/types';

export function ProfileCompletionBar({ completion }: { completion: ProfileCompletion }) {
  const incomplete = completion.sections.filter((s) => !s.complete).map((s) => s.name);

  return (
    <div className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="font-display text-sm font-semibold text-text-primary">
          Profile Completion
        </span>
        <span className="font-display text-sm font-bold text-aqua">
          {completion.percentage}%
        </span>
      </div>
      <div className="h-2 bg-bg-secondary rounded-full overflow-hidden">
        <div
          className="h-full bg-aqua rounded-full transition-all duration-500"
          style={{ width: `${completion.percentage}%` }}
        />
      </div>
      {incomplete.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {incomplete.map((name) => (
            <span
              key={name}
              className="px-2 py-0.5 rounded-full bg-bg-secondary border border-border text-xs text-text-muted font-display"
            >
              {name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
