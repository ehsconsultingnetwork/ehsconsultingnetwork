import type { Metadata } from "next";
import { Hero } from "@/components/sections/hero";
import { CTABanner } from "@/components/sections/cta-banner";
import { FAQAccordion } from "@/components/sections/faq-accordion";

export const metadata: Metadata = {
  title: "FAQ & Resources — EHS Consulting Network",
};

export default function ResourcesPage() {
  return (
    <>
      <Hero
        chip="Support & Resources"
        title={
          <>
            Frequently Asked{" "}
            <span className="gradient-text">Questions</span>
          </>
        }
        subtitle="Everything you need to know about the EHSCN marketplace — from how matching works to pricing, vetting, and ongoing support."
      />

      {/* FAQ accordion section */}
      <section className="section-padding bg-bg-primary">
        <div className="max-w-[800px] mx-auto px-8">
          <FAQAccordion />
        </div>
      </section>

      <CTABanner
        title="Still Have Questions?"
        subtitle="Our team is happy to walk you through how EHSCN works and help you find the right EHS professional for your needs."
        ctaLabel="Contact Us"
        ctaHref="/contact"
      />
    </>
  );
}
