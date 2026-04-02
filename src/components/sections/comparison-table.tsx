const ROWS = [
  {
    feature: "Matching Speed",
    ehscn: "48 hours",
    traditional: "2–4 weeks",
  },
  {
    feature: "Placement Fees",
    ehscn: "$0",
    traditional: "$5K–$15K",
  },
  {
    feature: "Consultant Profiles",
    ehscn: "Public + rated",
    traditional: "Anonymous resumes",
  },
  {
    feature: "Scheduling",
    ehscn: "1-click booking",
    traditional: "Email back-and-forth",
  },
];

export function ComparisonTable() {
  return (
    <section className="section-padding bg-bg-secondary">
      <div className="max-w-[var(--width-max)] mx-auto px-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <span
            className="block w-8 h-[2px]"
            style={{ background: "var(--color-aqua)" }}
            aria-hidden="true"
          />
          <span className="font-display text-xs font-bold uppercase tracking-widest text-aqua">
            Why EHSCN
          </span>
        </div>
        <h2 className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] leading-tight tracking-tight text-text-primary mb-14">
          The Smarter Alternative
        </h2>

        {/* Table */}
        <div className="border border-border rounded-[var(--radius-default)] overflow-hidden">
          {/* Column headers */}
          <div className="grid grid-cols-3 text-center">
            <div className="py-5 px-6 border-r border-border font-display text-xs font-bold uppercase tracking-wider text-text-muted bg-bg-card" />
            <div
              className="py-5 px-6 border-r border-border font-display text-sm font-extrabold text-aqua"
              style={{ background: "rgba(54,198,170,0.08)" }}
            >
              EHSCN Platform
            </div>
            <div className="py-5 px-6 font-display text-sm font-bold text-text-secondary bg-bg-card">
              Traditional Staffing
            </div>
          </div>

          {/* Rows */}
          {ROWS.map((row, i) => (
            <div
              key={row.feature}
              className={["grid grid-cols-3 text-center border-t border-border", i % 2 === 0 ? "bg-bg-primary" : "bg-bg-card"].join(" ")}
            >
              <div className="py-5 px-6 border-r border-border font-display text-sm font-semibold text-text-primary text-left">
                {row.feature}
              </div>
              <div
                className="py-5 px-6 border-r border-border font-display text-sm font-bold text-aqua"
                style={{ background: "rgba(54,198,170,0.06)" }}
              >
                {row.ehscn}
              </div>
              <div className="py-5 px-6 text-sm text-text-secondary">
                {row.traditional}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
