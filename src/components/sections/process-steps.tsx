import { StepNumber } from "@/components/ui/badge";

// ─── Step 1: Visual mock — request form ───────────────────────────────────────

function RequestFormCard() {
  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-bg-card p-6 shadow-[0_4px_40px_rgba(0,0,0,0.12)]">
      {/* Card header */}
      <p className="font-display text-[0.65rem] font-bold uppercase tracking-widest text-text-muted mb-4">
        New Request
      </p>

      {/* Service type chips */}
      <div className="mb-5">
        <p className="font-display text-[0.7rem] font-semibold text-text-secondary mb-2">
          Service Type
        </p>
        <div className="flex flex-wrap gap-2">
          {["Safety Audit", "Training", "Policy Dev", "Consulting"].map((label) => (
            <span
              key={label}
              className={[
                "px-3 py-1 rounded-full font-display text-xs font-semibold border transition-colors",
                label === "Safety Audit"
                  ? "bg-aqua/15 border-aqua/40 text-aqua"
                  : "bg-bg-secondary border-border text-text-muted",
              ].join(" ")}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Mock input fields */}
      <div className="flex flex-col gap-3 mb-5">
        {["Project location / state", "Preferred timeline", "Company / industry"].map((placeholder) => (
          <div
            key={placeholder}
            className="h-9 rounded-[var(--radius-default)] border border-border bg-bg-secondary px-3 flex items-center"
          >
            <span className="text-xs text-text-muted">{placeholder}</span>
          </div>
        ))}
      </div>

      {/* Submit button mock */}
      <div
        className="h-10 rounded-[var(--radius-default)] flex items-center justify-center font-display text-sm font-bold text-white"
        style={{
          background: "linear-gradient(135deg, var(--color-aqua), var(--color-blue-bright))",
        }}
      >
        Submit Request →
      </div>
    </div>
  );
}

// ─── Step 2: Visual mock — matching dashboard ─────────────────────────────────

const MOCK_MATCHES = [
  { initials: "JR", name: "J. Ramirez", cert: "CSP", pct: 98, highlighted: true },
  { initials: "SC", name: "S. Chen", cert: "CIH", pct: 91, highlighted: false },
  { initials: "MO", name: "M. Okafor", cert: "ARM", pct: 87, highlighted: false },
];

function MatchingDashboardCard() {
  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-bg-card p-6 shadow-[0_4px_40px_rgba(0,0,0,0.12)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <p className="font-display text-[0.65rem] font-bold uppercase tracking-widest text-text-muted">
          Top Matches Found
        </p>
        <span
          className="px-2.5 py-1 rounded-full font-display text-[0.6rem] font-bold uppercase tracking-wider"
          style={{ background: "rgba(54,198,170,0.12)", color: "var(--color-aqua)" }}
        >
          48hrs
        </span>
      </div>

      {/* Profile cards */}
      <div className="flex flex-col gap-3">
        {MOCK_MATCHES.map(({ initials, name, cert, pct, highlighted }) => (
          <div
            key={name}
            className={[
              "flex items-center gap-3 rounded-[var(--radius-default)] border px-4 py-3 transition-colors",
              highlighted
                ? "border-aqua/40 bg-aqua/8"
                : "border-border bg-bg-secondary",
            ].join(" ")}
            style={highlighted ? { background: "rgba(54,198,170,0.08)" } : undefined}
          >
            {/* Avatar */}
            <div
              className={[
                "w-9 h-9 rounded-full flex items-center justify-center font-display text-xs font-bold text-white shrink-0",
                highlighted ? "bg-gradient-to-br from-aqua to-blue" : "bg-bg-card",
              ].join(" ")}
              style={
                !highlighted
                  ? { background: "var(--color-border)", color: "var(--color-text-secondary)" }
                  : undefined
              }
            >
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-sm font-semibold text-text-primary leading-none mb-0.5">
                {name}
              </p>
              <p className="font-display text-[0.65rem] text-text-muted">{cert} Certified</p>
            </div>
            {/* Match % */}
            <span
              className={[
                "font-display text-sm font-extrabold",
                highlighted ? "text-aqua" : "text-text-muted",
              ].join(" ")}
            >
              {pct}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Step 3: Visual mock — deliverables panel ─────────────────────────────────

const MOCK_DELIVERABLES = [
  { label: "Full Audit Report", done: true },
  { label: "Corrective Action Plan", done: true },
  { label: "Training Certificates", done: true },
  { label: "30-Day Follow-Up", done: false },
];

function DeliverablesCard() {
  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-bg-card p-6 shadow-[0_4px_40px_rgba(0,0,0,0.12)]">
      {/* Header */}
      <p className="font-display text-[0.65rem] font-bold uppercase tracking-widest text-text-muted mb-5">
        Project Deliverables
      </p>

      <div className="flex flex-col gap-3">
        {MOCK_DELIVERABLES.map(({ label, done }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-[var(--radius-default)] border border-border bg-bg-secondary px-4 py-3"
          >
            {/* Status icon */}
            <div
              className={[
                "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                done
                  ? "text-white"
                  : "border border-border bg-bg-card text-text-muted",
              ].join(" ")}
              style={done ? { background: "var(--color-aqua)" } : undefined}
              aria-label={done ? "Completed" : "Pending"}
            >
              {done ? "✓" : "→"}
            </div>
            <span
              className={[
                "font-display text-sm",
                done ? "text-text-primary font-medium" : "text-text-muted",
              ].join(" ")}
            >
              {label}
            </span>
            {done && (
              <span
                className="ml-auto font-display text-[0.6rem] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                style={{ background: "rgba(54,198,170,0.12)", color: "var(--color-aqua)" }}
              >
                Done
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="mt-5">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-display text-[0.65rem] text-text-muted">Progress</span>
          <span className="font-display text-[0.65rem] font-bold text-aqua">75%</span>
        </div>
        <div className="h-1.5 rounded-full bg-bg-primary overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{
              width: "75%",
              background: "linear-gradient(90deg, var(--color-aqua), var(--color-blue-bright))",
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ─── Step data ────────────────────────────────────────────────────────────────

const STEPS = [
  {
    number: 1,
    label: "Step One",
    title: "Submit Your Request",
    description:
      "Tell us what you need. Our intelligent intake form takes less than 3 minutes and gives us everything required to find your ideal match.",
    features: [
      { icon: "📄", text: "Choose your service type" },
      { icon: "🌍", text: "Specify location & timeline" },
      { icon: "🏭", text: "Share industry context" },
      { icon: "⏰", text: "Get a response in 24 hours" },
    ],
    visual: <RequestFormCard />,
    reverse: false,
  },
  {
    number: 2,
    label: "Step Two",
    title: "We Match You with the Right Expert",
    description:
      "Our team reviews your request and surfaces the top-qualified EHS professionals whose credentials, certifications, and availability align with your project.",
    features: [
      { icon: "🎯", text: "Precision-matched to your needs" },
      { icon: "✅", text: "Pre-vetted credentials" },
      { icon: "📋", text: "Full profiles & portfolios" },
      { icon: "⚡", text: "Delivered in 24–48 hours" },
    ],
    visual: <MatchingDashboardCard />,
    reverse: true,
  },
  {
    number: 3,
    label: "Step Three",
    title: "Get Results & Peace of Mind",
    description:
      "Your consultant delivers professional-grade work backed by our quality oversight. Every engagement includes structured deliverables and follow-up support.",
    features: [
      { icon: "📊", text: "Professional reports & documentation" },
      { icon: "🔒", text: "Quality oversight built in" },
      { icon: "💬", text: "Direct communication throughout" },
      { icon: "🔄", text: "30-day follow-up support" },
    ],
    visual: <DeliverablesCard />,
    reverse: false,
  },
] as const;

// ─── Main component ───────────────────────────────────────────────────────────

export function ProcessSteps() {
  return (
    <section className="section-padding bg-bg-primary">
      <div className="max-w-[var(--width-max)] mx-auto px-8">
        {/* Section header */}
        <div className="text-center mb-20">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span
              className="block w-8 h-[2px]"
              style={{ background: "var(--color-aqua)" }}
              aria-hidden="true"
            />
            <span className="font-display text-xs font-bold uppercase tracking-widest text-aqua">
              The Process
            </span>
            <span
              className="block w-8 h-[2px]"
              style={{ background: "var(--color-aqua)" }}
              aria-hidden="true"
            />
          </div>
          <h2 className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] leading-tight tracking-tight text-text-primary mb-4">
            Three Steps to Expert EHS Help
          </h2>
          <p className="text-text-secondary max-w-xl mx-auto leading-relaxed">
            We&apos;ve eliminated every friction point between your safety need and a qualified
            expert ready to solve it.
          </p>
        </div>

        {/* Steps */}
        <div className="flex flex-col gap-24">
          {STEPS.map(({ number, label, title, description, features, visual, reverse }) => (
            <div
              key={number}
              className={[
                "grid grid-cols-1 lg:grid-cols-2 gap-12 items-center",
              ].join(" ")}
            >
              {/* Visual card — order swaps on reverse steps */}
              <div className={reverse ? "lg:order-2" : "lg:order-1"}>
                {visual}
              </div>

              {/* Content */}
              <div className={reverse ? "lg:order-1" : "lg:order-2"}>
                {/* Step number + label */}
                <div className="flex items-center gap-4 mb-5">
                  <StepNumber step={number} />
                  <span className="font-display text-xs font-bold uppercase tracking-widest text-text-muted">
                    {label}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-display font-extrabold text-[clamp(1.5rem,3vw,2rem)] leading-tight tracking-tight text-text-primary mb-4">
                  {title}
                </h3>

                {/* Description */}
                <p className="text-text-secondary leading-relaxed mb-8">{description}</p>

                {/* Feature bullets */}
                <ul className="flex flex-col gap-3">
                  {features.map(({ icon, text }) => (
                    <li key={text} className="flex items-center gap-3">
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0"
                        style={{ background: "rgba(54,198,170,0.1)" }}
                        aria-hidden="true"
                      >
                        {icon}
                      </span>
                      <span className="text-sm text-text-primary font-medium">{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
