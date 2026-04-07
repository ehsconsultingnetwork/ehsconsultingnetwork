import { startDemo } from './actions';

export const metadata = { title: 'EHSCN Platform Demo' };

export default function DemoStartPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-bg-primary px-6">
      <div className="max-w-lg w-full text-center">
        {/* Logo wordmark */}
        <div className="mb-8">
          <span className="font-display font-bold text-2xl tracking-tight">
            EHS<span className="text-aqua">CN</span>
          </span>
        </div>

        <h1 className="font-display text-4xl font-bold text-text-primary mb-4 leading-tight">
          See the Platform <span className="gradient-text">in Action</span>
        </h1>

        <p className="text-text-secondary text-lg leading-relaxed mb-10">
          This 5-minute walkthrough shows the full workflow — from posting a job
          with AI to hiring a consultant — start to finish.
        </p>

        {/* What you'll see */}
        <div className="text-left space-y-3 mb-10 bg-bg-card border border-border rounded-lg p-6">
          {[
            ['✦', 'Post a job using AI chat (~90 sec vs 8 min on the old platform)'],
            ['→', 'Watch the form fill itself from a single conversation'],
            ['👤', 'Switch to the consultant perspective and place a bid'],
            ['✓', 'Accept the bid and complete the loop'],
          ].map(([icon, text]) => (
            <div key={text} className="flex items-start gap-3 text-sm text-text-secondary">
              <span className="text-aqua font-bold shrink-0 mt-0.5">{icon}</span>
              <span>{text}</span>
            </div>
          ))}
        </div>

        <form action={startDemo}>
          <button
            type="submit"
            className="w-full px-8 py-4 bg-aqua text-white font-display font-bold text-base rounded-(--radius-default) shadow-[0_4px_24px_rgba(54,198,170,0.35)] hover:bg-aqua-bright hover:-translate-y-0.5 transition-all duration-200"
          >
            Start Demo →
          </button>
        </form>

        <p className="mt-4 text-text-muted text-xs">
          Uses a pre-seeded demo account. Your data is safe.
        </p>
      </div>
    </div>
  );
}
