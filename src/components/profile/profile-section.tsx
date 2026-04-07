import Link from 'next/link';

interface Props {
  title: string;
  editHref?: string;
  complete?: boolean;
  children: React.ReactNode;
}

export function ProfileSection({ title, editHref, complete, children }: Props) {
  return (
    <div className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-base font-semibold text-text-primary">{title}</h2>
          {complete !== undefined && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-display font-medium ${
              complete
                ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/30'
                : 'bg-bg-secondary text-text-muted border border-border'
            }`}>
              {complete ? 'Complete' : 'Incomplete'}
            </span>
          )}
        </div>
        {editHref && (
          <Link
            href={editHref}
            className="text-sm font-display font-medium text-aqua hover:text-aqua-bright transition-colors"
          >
            Edit →
          </Link>
        )}
      </div>
      {children}
    </div>
  );
}
