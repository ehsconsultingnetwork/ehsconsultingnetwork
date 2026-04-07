import Link from 'next/link';

export const metadata = { title: 'Demo Complete — EHSCN' };

const TIMELINE = [
  { icon: '✦', label: 'Posted job via AI chat', time: '~90 sec', vs: '~8 min on old platform' },
  { icon: '→', label: 'Job live to consultants', time: 'Instant', vs: '24–48 hr on YellowBird' },
  { icon: '📋', label: 'Consultant placed bid', time: 'Minutes', vs: 'Manual matching required' },
  { icon: '✓', label: 'Consultant hired', time: '1 click', vs: 'Multiple email chains' },
];

export default function DemoSummaryPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-bg-primary px-6 py-16">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-aqua/10 border border-aqua/30 mb-6">
            <span className="text-3xl">✓</span>
          </div>
          <h1 className="font-display text-4xl font-bold text-text-primary mb-3">
            Here&rsquo;s what just happened
          </h1>
          <p className="text-text-secondary text-lg">
            Full loop — job posted to consultant hired — in under 5 minutes.
          </p>
        </div>

        {/* Timeline */}
        <div className="space-y-3 mb-12">
          {TIMELINE.map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-4 bg-bg-card border border-border rounded-lg px-5 py-4"
            >
              <span className="text-aqua font-bold text-lg w-6 text-center shrink-0">
                {item.icon}
              </span>
              <div className="flex-1">
                <p className="font-display font-semibold text-text-primary text-sm">
                  {item.label}
                </p>
                <p className="text-text-muted text-xs mt-0.5">vs. {item.vs}</p>
              </div>
              <span className="text-aqua font-display font-bold text-sm shrink-0">
                {item.time}
              </span>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/dashboard"
            className="flex-1 text-center px-6 py-3.5 bg-aqua text-white font-display font-semibold rounded-(--radius-default) hover:bg-aqua-bright transition-colors"
          >
            Explore the Platform →
          </Link>
          <Link
            href="/contact"
            className="flex-1 text-center px-6 py-3.5 border border-border text-text-primary font-display font-semibold rounded-(--radius-default) hover:bg-bg-secondary transition-colors"
          >
            Book a Discovery Call
          </Link>
        </div>
      </div>
    </div>
  );
}
