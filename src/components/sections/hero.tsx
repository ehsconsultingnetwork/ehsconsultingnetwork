import Link from "next/link";
import { Chip } from "@/components/ui/badge";

interface HeroProps {
  chip: React.ReactNode;
  title: React.ReactNode;
  subtitle: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  children?: React.ReactNode;
}

export function Hero({ chip, title, subtitle, primaryCta, secondaryCta, children }: HeroProps) {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden noise-overlay grid-overlay bg-bg-primary">
      {/* Background glows */}
      <div
        aria-hidden="true"
        className="absolute top-[-10%] left-[10%] w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(54,198,170,0.12) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[-5%] right-[5%] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(37,112,163,0.1) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(212,127,46,0.08) 0%, transparent 70%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full max-w-[var(--width-max)] mx-auto px-8 py-24 text-center">
        {/* Chip / Logo slot */}
        <div
          className="animate-fade-up mb-8 flex justify-center"
          style={{ animationDelay: "0.1s", opacity: 0 }}
        >
          {typeof chip === "string" ? <Chip>{chip}</Chip> : chip}
        </div>

        {/* H1 */}
        <h1
          className="animate-fade-up font-display font-extrabold leading-[1.05] tracking-tight text-text-primary mb-6"
          style={{
            fontSize: "clamp(3rem, 6vw, 5rem)",
            animationDelay: "0.2s",
            opacity: 0,
          }}
        >
          {title}
        </h1>

        {/* Subtitle */}
        <p
          className="animate-fade-up text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed mb-10"
          style={{ animationDelay: "0.35s", opacity: 0 }}
        >
          {subtitle}
        </p>

        {/* CTA Buttons */}
        {(primaryCta || secondaryCta) && (
          <div
            className="animate-fade-up flex flex-wrap items-center justify-center gap-4 mb-16"
            style={{ animationDelay: "0.5s", opacity: 0 }}
          >
            {primaryCta && (
              <Link
                href={primaryCta.href}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-[var(--radius-default)] font-display font-semibold text-sm bg-amber text-white transition-all duration-200 hover:shadow-[0_4px_20px_rgba(212,127,46,0.4)] hover:-translate-y-px"
              >
                {primaryCta.label}
              </Link>
            )}
            {secondaryCta && (
              <Link
                href={secondaryCta.href}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-[var(--radius-default)] font-display font-semibold text-sm bg-transparent border border-[rgba(0,0,0,0.12)] text-text-primary transition-all duration-200 hover:border-border-hover hover:bg-glow"
              >
                {secondaryCta.label}
              </Link>
            )}
          </div>
        )}

        {/* Children slot (e.g. StatsRow) */}
        {children && (
          <div
            className="animate-fade-up"
            style={{ animationDelay: "0.65s", opacity: 0 }}
          >
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
