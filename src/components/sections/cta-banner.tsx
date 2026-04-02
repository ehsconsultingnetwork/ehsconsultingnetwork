import Link from "next/link";

interface CTABannerProps {
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function CTABanner({
  title = "Ready to Close Your Safety Gaps?",
  subtitle = "Get matched with a vetted EHS professional today. No placement fees, no long wait times — just expert help when you need it.",
  ctaLabel = "Get Started — It's Free",
  ctaHref = "/contact",
}: CTABannerProps) {
  return (
    <section className="section-padding bg-bg-secondary relative overflow-hidden">
      {/* Glow accents */}
      <div
        aria-hidden="true"
        className="absolute top-[-20%] left-[30%] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(54,198,170,0.12) 0%, transparent 65%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[-20%] right-[20%] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(37,112,163,0.1) 0%, transparent 65%)",
        }}
      />

      <div className="relative z-10 max-w-[var(--width-max)] mx-auto px-8 text-center">
        <h2 className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] leading-tight tracking-tight text-text-primary mb-5">
          {title}
        </h2>
        <p className="text-text-secondary text-lg max-w-xl mx-auto leading-relaxed mb-10">
          {subtitle}
        </p>
        <Link
          href={ctaHref}
          className="inline-flex items-center gap-2 px-10 py-4 rounded-[var(--radius-default)] font-display font-bold text-base text-white transition-all duration-200 hover:shadow-[0_8px_30px_rgba(54,198,170,0.35)] hover:-translate-y-px"
          style={{
            background: "linear-gradient(135deg, var(--color-aqua), var(--color-blue-bright))",
          }}
        >
          {ctaLabel}
        </Link>
      </div>
    </section>
  );
}
