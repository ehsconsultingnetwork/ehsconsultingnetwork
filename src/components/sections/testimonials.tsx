const TESTIMONIALS = [
  {
    quote:
      "EHSCN matched us with a safety consultant within 24 hours of posting our need. The consultant was credentialed, experienced in our industry, and on-site within a week. The process was seamless.",
    author: "Director of Operations",
    company: "National Manufacturing Company",
  },
  {
    quote:
      "We needed OSHA 30 training across three sites in two weeks. EHSCN found us a qualified trainer who handled all the logistics and delivered an outstanding program. We'll use this platform again.",
    author: "VP of Safety",
    company: "Regional Construction Firm",
  },
  {
    quote:
      "The quality of consultants on this platform is exceptional. We've used EHSCN for five engagements now — everything from policy development to loss control surveys — and the results speak for themselves.",
    author: "Risk Manager",
    company: "Insurance Brokerage",
  },
];

export function Testimonials() {
  return (
    <section className="section-padding bg-bg-primary">
      <div className="max-w-[var(--width-max)] mx-auto px-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <span
            className="block w-8 h-[2px]"
            style={{ background: "var(--color-aqua)" }}
            aria-hidden="true"
          />
          <span className="font-display text-xs font-bold uppercase tracking-widest text-aqua">
            Client Stories
          </span>
        </div>
        <h2 className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] leading-tight tracking-tight text-text-primary mb-14">
          Trusted by Safety Leaders Nationwide
        </h2>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.author}
              className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-8 flex flex-col"
            >
              {/* Stars */}
              <div className="flex gap-0.5 mb-5 text-amber text-base" aria-label="5 stars">
                {"⭐".repeat(5)}
              </div>

              <p className="text-[0.9rem] text-text-secondary leading-relaxed flex-1 mb-6 italic">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div>
                <div className="font-display font-semibold text-sm text-text-primary">
                  {t.author}
                </div>
                <div className="text-xs text-text-muted mt-0.5">{t.company}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
