import type { Metadata } from "next";
import { Hero } from "@/components/sections/hero";
import { ProcessSteps } from "@/components/sections/process-steps";
import { ComparisonTable } from "@/components/sections/comparison-table";
import { CTABanner } from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "How It Works — EHS Consulting Network",
};

export default function HowItWorksPage() {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <Hero
        chip="Simple. Fast. Trusted."
        title={
          <>
            How{" "}
            <span className="gradient-text">EHSCN</span>{" "}
            Works
          </>
        }
        subtitle="From submitting your request to receiving expert deliverables — our process is designed to get you results in days, not months."
        primaryCta={{ label: "Submit a Request", href: "/contact" }}
        secondaryCta={{ label: "Browse Consultants", href: "/services" }}
      />

      {/* ── Detailed 3-step process ───────────────────────────────────── */}
      <ProcessSteps />

      {/* ── EHSCN vs Traditional comparison ──────────────────────────── */}
      <ComparisonTable />

      {/* ── Bottom CTA ───────────────────────────────────────────────── */}
      <CTABanner
        title="Ready to Get Started?"
        subtitle="Submit your request today and get matched with a vetted EHS professional in 48 hours or less. No placement fees, no guesswork."
        ctaLabel="Submit a Request — It's Free"
        ctaHref="/contact"
      />
    </>
  );
}
