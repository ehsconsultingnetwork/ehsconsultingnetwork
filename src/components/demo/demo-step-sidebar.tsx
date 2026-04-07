// src/components/demo/demo-step-sidebar.tsx
import type { DemoStepConfig } from './demo-steps';

const TOTAL_STEPS = 5;
const STEP_NUMBERS = [2, 3, 4, 5];

interface DemoStepSidebarProps {
  stepConfig: DemoStepConfig;
  jobId?: string;
}

export function DemoStepSidebar({ stepConfig, jobId }: DemoStepSidebarProps) {
  const switchTarget =
    stepConfig.cta.action === 'switch-to-consultant' ? 'consultant' : 'client';
  const switchRedirectTo =
    stepConfig.cta.action === 'switch-to-consultant'
      ? `/demo/step/4?job=${jobId}`
      : `/demo/step/5?job=${jobId}`;

  return (
    <div className="flex flex-col h-full p-8">
      {/* EHSCN wordmark */}
      <div className="mb-8">
        <span className="font-display font-bold text-sm text-aqua tracking-widest uppercase">
          EHSCN Demo
        </span>
      </div>

      {/* Progress dots */}
      <div className="flex gap-2 mb-8">
        {STEP_NUMBERS.map((n) => (
          <div
            key={n}
            className={`h-2 rounded-full transition-all duration-300 ${
              n === stepConfig.step
                ? 'w-6 bg-aqua'
                : n < stepConfig.step
                ? 'w-2 bg-aqua/40'
                : 'w-2 bg-border'
            }`}
          />
        ))}
      </div>

      {/* Step label */}
      <p className="text-[0.65rem] font-display font-semibold uppercase tracking-widest text-aqua mb-2">
        Step {stepConfig.step} of {TOTAL_STEPS}
      </p>

      {/* Title */}
      <h2 className="font-display text-2xl font-bold text-text-primary mb-4 leading-snug">
        {stepConfig.title}
      </h2>

      {/* Narrative */}
      <p className="text-text-secondary text-sm leading-relaxed mb-6">
        {stepConfig.narrative}
      </p>

      {/* Callout stat */}
      {stepConfig.callout && (
        <div className="border-l-4 border-aqua bg-aqua/5 rounded-r-lg px-4 py-3 mb-8 text-sm">
          <p className="font-display font-semibold text-text-muted text-[0.65rem] uppercase tracking-wider mb-1">
            {stepConfig.callout.label}
          </p>
          <p className="text-text-muted line-through text-xs mb-0.5">
            {stepConfig.callout.old}
          </p>
          <p className="text-aqua font-semibold">{stepConfig.callout.new}</p>
        </div>
      )}

      {/* CTA */}
      <div className="mt-auto">
        {stepConfig.cta.action === 'none' ? (
          <p className="text-text-muted text-xs italic">{stepConfig.cta.label}</p>
        ) : (
          <form action="/api/demo/switch-role" method="POST">
            <input type="hidden" name="target" value={switchTarget} />
            <input type="hidden" name="redirectTo" value={switchRedirectTo} />
            <button
              type="submit"
              className="w-full px-5 py-3 bg-aqua text-white font-display font-semibold text-sm rounded-(--radius-default) hover:bg-aqua-bright transition-colors"
            >
              {stepConfig.cta.label}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
