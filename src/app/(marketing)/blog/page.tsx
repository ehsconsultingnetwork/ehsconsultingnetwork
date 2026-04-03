import type { Metadata } from "next";
import { Hero } from "@/components/sections/hero";
import { Timeline } from "@/components/sections/timeline";
import { NewsletterForm } from "@/components/sections/newsletter-form";

export const metadata: Metadata = {
  title: "Platform Updates & New Features — EHS Consulting Network",
};

export default function BlogPage() {
  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <Hero
        chip="Product Updates"
        title={
          <>
            Platform Updates &{" "}
            <span className="gradient-text">New Features</span>
          </>
        }
        subtitle="Stay current with the latest improvements, major releases, and bug fixes shipping to the EHSCN platform."
      />

      {/* ── Release Timeline ──────────────────────────────────────────── */}
      <Timeline />

      {/* ── Newsletter Signup ─────────────────────────────────────────── */}
      <section className="py-24 bg-bg-secondary">
        <div className="max-w-[var(--width-max)] mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Left: copy */}
            <div>
              <h2
                className="font-display font-extrabold text-text-primary leading-tight mb-4"
                style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}
              >
                Stay Ahead of{" "}
                <span className="gradient-text">Every Update</span>
              </h2>
              <p className="text-text-secondary leading-relaxed text-base">
                Get release notes, feature announcements, and platform improvements delivered straight to your inbox — so you never miss a capability that could save your team time.
              </p>
            </div>

            {/* Right: email form */}
            <div>
              <NewsletterForm />
              <p className="mt-3 text-xs text-text-muted font-display">
                No spam, ever. Unsubscribe any time.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
