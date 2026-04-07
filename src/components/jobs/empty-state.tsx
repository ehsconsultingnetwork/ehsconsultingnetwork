import Link from 'next/link';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function EmptyState({ icon = '📋', title, description, ctaLabel, ctaHref }: EmptyStateProps) {
  return (
    <div className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-12 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="font-display text-lg font-semibold text-text-primary mb-2">{title}</h3>
      <p className="text-sm text-text-secondary max-w-sm mx-auto mb-6">{description}</p>
      {ctaLabel && ctaHref && (
        <Link
          href={ctaHref}
          className="inline-flex items-center gap-2 px-6 py-3 bg-amber text-white font-display font-semibold text-sm rounded-[var(--radius-default)] shadow-[0_4px_20px_rgba(212,127,46,0.3)] hover:bg-amber-bright hover:-translate-y-0.5 transition-all duration-200"
        >
          {ctaLabel} <span>&rarr;</span>
        </Link>
      )}
    </div>
  );
}
