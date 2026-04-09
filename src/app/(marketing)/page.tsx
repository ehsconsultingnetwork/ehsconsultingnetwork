import Link from "next/link";
import Image from "next/image";
import { Logo } from "@/components/ui/logo";
import { Hero } from "@/components/sections/hero";
import { StatsRow } from "@/components/sections/stats-row";
import { TrustMarquee } from "@/components/sections/trust-marquee";
import { ServiceCards } from "@/components/sections/service-cards";
import { HowSteps } from "@/components/sections/how-steps";
import { IndustriesGrid } from "@/components/sections/industries-grid";
import { Testimonials } from "@/components/sections/testimonials";
import { ComparisonTable } from "@/components/sections/comparison-table";
import { CTABanner } from "@/components/sections/cta-banner";


export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ signup?: string }>;
}) {
  const { signup } = await searchParams;

  return (
    <>
      {signup === "success" && (
        <div className="bg-aqua/10 border-b border-aqua/20 px-6 py-4 text-center">
          <p className="font-display text-sm font-medium text-aqua">
            Account created! Check your email to confirm, then you can log in.
          </p>
        </div>
      )}
      <Hero
        chip={<Image src="/images/ehs-logo-icon.png" alt="EHS Consulting Network" width={120} height={47} style={{ height: "47px", width: "auto" }} />}
        title={
          <>
            Your Safety Program,
            <br />
            <span className="gradient-text">Executed Nationwide</span>
          </>
        }
        subtitle="Connect with vetted Environmental Health & Safety professionals in 48 hours or less. No placement fees. No guesswork. Just expert execution."
        primaryCta={{ label: "Post a Job", href: "/contact" }}
        secondaryCta={{ label: "Get Hired", href: "/login" }}
      >
        <StatsRow />
      </Hero>

      <TrustMarquee />

      <ServiceCards />

      {/* Mid-page inline CTA */}
      <div className="bg-bg-primary py-12 text-center">
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 px-10 py-4 rounded-[var(--radius-default)] font-display font-bold text-base text-white transition-all duration-200 hover:shadow-[0_8px_30px_rgba(54,198,170,0.35)] hover:-translate-y-px"
          style={{
            background: "linear-gradient(135deg, var(--color-aqua), var(--color-blue-bright))",
          }}
        >
          Find an EHS Consultant →
        </Link>
      </div>

      <HowSteps />

      <IndustriesGrid />

      <Testimonials />

      <ComparisonTable />

      <CTABanner />

    </>
  );
}
