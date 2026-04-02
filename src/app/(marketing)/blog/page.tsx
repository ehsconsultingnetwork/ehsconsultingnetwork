import type { Metadata } from "next";
import { Hero } from "@/components/sections/hero";
import { Timeline } from "@/components/sections/timeline";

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
              <h2 className="font-display font-extrabold text-text-primary leading-tight mb-4"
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
              <form
                className="flex flex-col sm:flex-row gap-3"
                aria-label="Subscribe to platform updates"
                onSubmit={undefined}
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  placeholder="your@email.com"
                  className="flex-1 px-4 py-3 bg-bg-primary border border-border rounded-[var(--radius-default)] font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua focus:shadow-[0_0_0_3px_rgba(54,198,170,0.08)] transition-all duration-200"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[var(--radius-default)] font-display font-semibold text-sm bg-amber text-white transition-all duration-200 hover:shadow-[0_4px_20px_rgba(212,127,46,0.4)] hover:-translate-y-px whitespace-nowrap cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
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
