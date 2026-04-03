"use client";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-[var(--width-max)] mx-auto px-6 py-20">
      <div className="max-w-lg mx-auto text-center">
        <div className="text-5xl mb-6" aria-hidden="true">⚠️</div>

        <h2 className="font-display text-2xl font-bold text-text-primary mb-4">
          Something went wrong
        </h2>

        <p className="text-text-secondary leading-relaxed mb-2">
          {error.message || "An unexpected error occurred in the dashboard."}
        </p>

        {error.digest && (
          <p className="text-xs text-text-muted font-mono mb-6">
            Error ID: {error.digest}
          </p>
        )}

        <button
          onClick={reset}
          className="inline-flex items-center gap-2 px-6 py-3 bg-amber text-white font-display font-semibold text-sm rounded-[var(--radius-default)] shadow-[0_4px_20px_rgba(212,127,46,0.3)] hover:bg-amber-bright hover:-translate-y-0.5 transition-all duration-200"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
