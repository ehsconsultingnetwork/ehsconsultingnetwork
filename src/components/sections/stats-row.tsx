const STATS = [
  { value: "500+", label: "Vetted EHS Professionals" },
  { value: "48hr", label: "Average Match Time" },
  { value: "50", label: "States with Coverage" },
  { value: "30%", label: "More Cost-Effective" },
];

export function StatsRow() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 border border-border rounded-[var(--radius-default)] overflow-hidden bg-bg-card">
      {STATS.map((stat, i) => (
        <div
          key={stat.label}
          className={[
            "text-center py-6 px-4",
            i < STATS.length - 1 ? "border-r border-border last:border-r-0" : "",
          ].join(" ")}
        >
          <div className="font-display text-3xl font-extrabold gradient-text mb-1">
            {stat.value}
          </div>
          <div className="text-xs text-text-muted font-display uppercase tracking-wider">
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
}
