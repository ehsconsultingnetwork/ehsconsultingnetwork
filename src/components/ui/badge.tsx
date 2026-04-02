// ─── Chip ─────────────────────────────────────────────────────────────────────

interface ChipProps {
  children: React.ReactNode;
  className?: string;
}

export function Chip({ children, className = "" }: ChipProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border-hover bg-glow font-display text-xs font-medium text-aqua animate-fade-up",
        className,
      ].join(" ")}
    >
      <span className="w-2 h-2 rounded-full bg-aqua-bright animate-glow" aria-hidden="true" />
      {children}
    </span>
  );
}

// ─── ReleaseBadge ─────────────────────────────────────────────────────────────

type ReleaseVariant = "feature" | "improvement" | "major" | "fix";

interface ReleaseBadgeProps {
  variant: ReleaseVariant;
  className?: string;
}

const releaseConfig: Record<ReleaseVariant, { label: string; classes: string }> = {
  feature: {
    label: "NEW FEATURE",
    classes: "bg-aqua/10 text-aqua",
  },
  improvement: {
    label: "IMPROVEMENT",
    classes: "bg-blue/10 text-blue",
  },
  major: {
    label: "MAJOR UPDATE",
    classes: "bg-amber/10 text-amber",
  },
  fix: {
    label: "BUG FIX",
    classes: "bg-border text-text-muted",
  },
};

export function ReleaseBadge({ variant, className = "" }: ReleaseBadgeProps) {
  const { label, classes } = releaseConfig[variant];
  return (
    <span
      className={[
        "inline-block px-2.5 py-1 rounded-full font-display text-[0.6rem] font-bold uppercase tracking-wider",
        classes,
        className,
      ].join(" ")}
    >
      {label}
    </span>
  );
}

// ─── StepNumber ───────────────────────────────────────────────────────────────

interface StepNumberProps {
  step: number;
  className?: string;
}

export function StepNumber({ step, className = "" }: StepNumberProps) {
  return (
    <div
      className={[
        "w-12 h-12 rounded-full bg-gradient-to-br from-aqua to-blue flex items-center justify-center text-white font-display font-extrabold text-lg shadow-[0_0_20px_rgba(54,198,170,0.3)]",
        className,
      ].join(" ")}
      aria-label={`Step ${step}`}
    >
      {step}
    </div>
  );
}
