import type { Metadata } from "next";
import { Hero } from "@/components/sections/hero";
import { ContactForm } from "@/components/sections/contact-form";

export const metadata: Metadata = {
  title: "Contact Us — EHS Consulting Network",
};

export default function ContactPage() {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <Hero
        chip="Get in Touch"
        title={
          <>
            Let&apos;s Talk About{" "}
            <span className="gradient-text">Your EHS Needs</span>
          </>
        }
        subtitle="Whether you need a quick safety audit or a fully embedded EHS program, we match you with the right expert — fast."
      />

      {/* ── Contact Options ──────────────────────────────────────────── */}
      <section className="bg-bg-primary py-20">
        <div className="max-w-[var(--width-max)] mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Book a Discovery Call */}
            <div
              className="rounded-[var(--radius-card)] border border-border p-8 flex flex-col gap-4"
              style={{ background: "rgba(212,127,46,0.04)" }}
            >
              <span className="text-3xl" aria-hidden="true">📅</span>
              <h3 className="font-display font-bold text-lg text-text-primary">
                Book a Discovery Call
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed flex-1">
                Schedule a free 30-minute call with our team to discuss your
                EHS challenges and how we can help.
              </p>
              <a
                href="https://calendly.com/ehscn"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-default)] font-display font-semibold text-sm border border-border text-text-primary transition-all duration-200 hover:border-amber hover:text-amber hover:bg-[rgba(212,127,46,0.04)]"
              >
                Schedule a Call →
              </a>
            </div>

            {/* Send Us a Message */}
            <div
              className="rounded-[var(--radius-card)] border border-border p-8 flex flex-col gap-4"
              style={{ background: "rgba(37,112,163,0.04)" }}
            >
              <span className="text-3xl" aria-hidden="true">💬</span>
              <h3 className="font-display font-bold text-lg text-text-primary">
                Send Us a Message
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed flex-1">
                Fill out the form below and a member of our team will respond
                within one business day.
              </p>
              <a
                href="#contact-form"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-default)] font-display font-semibold text-sm border border-border text-text-primary transition-all duration-200 hover:border-[var(--color-blue-bright)] hover:text-[var(--color-blue-bright)] hover:bg-[rgba(37,112,163,0.04)]"
              >
                Send a Message →
              </a>
            </div>

            {/* Call Us Directly */}
            <div
              className="rounded-[var(--radius-card)] border border-border p-8 flex flex-col gap-4"
              style={{ background: "rgba(54,198,170,0.04)" }}
            >
              <span className="text-3xl" aria-hidden="true">📞</span>
              <h3 className="font-display font-bold text-lg text-text-primary">
                Call Us Directly
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed flex-1">
                Prefer to talk right now? Our team is available Monday through
                Friday, 8am – 6pm Central Time.
              </p>
              <a
                href="tel:18005550180"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-default)] font-display font-semibold text-sm border border-border text-text-primary transition-all duration-200 hover:border-aqua hover:text-aqua hover:bg-[rgba(54,198,170,0.04)]"
              >
                1-800-555-0180
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Form + Info Sidebar ──────────────────────────────────────── */}
      <section id="contact-form" className="bg-bg-secondary py-20">
        <div className="max-w-[var(--width-max)] mx-auto px-8">
          <div
            className="grid grid-cols-1 gap-12"
            style={{
              gridTemplateColumns: "1fr",
            }}
          >
            <div
              className="lg:grid lg:gap-12"
              style={{
                // 1.2fr 1fr split on large screens via inline style
                gridTemplateColumns: "1.2fr 1fr",
              }}
            >
              {/* Left — Form */}
              <div>
                <p className="font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-3">
                  Project Inquiry
                </p>
                <h2 className="font-display font-extrabold text-3xl text-text-primary mb-8 leading-tight">
                  Tell Us About Your Project
                </h2>
                <div className="rounded-[var(--radius-card)] border border-border bg-bg-primary p-8">
                  <ContactForm />
                </div>
              </div>

              {/* Right — Info */}
              <div className="flex flex-col gap-6 mt-12 lg:mt-0">
                {/* Contact Information */}
                <div className="rounded-[var(--radius-card)] border border-border bg-bg-primary p-8">
                  <h3 className="font-display font-bold text-lg text-text-primary mb-6">
                    Contact Information
                  </h3>
                  <ul className="flex flex-col gap-5">
                    <li className="flex items-start gap-3">
                      <span className="text-xl mt-0.5" aria-hidden="true">✉️</span>
                      <div>
                        <p className="font-display text-[0.65rem] font-semibold uppercase tracking-wider text-text-muted mb-0.5">
                          Email
                        </p>
                        <a
                          href="mailto:hello@ehscn.com"
                          className="text-sm text-text-primary hover:text-aqua transition-colors"
                        >
                          hello@ehscn.com
                        </a>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-xl mt-0.5" aria-hidden="true">📞</span>
                      <div>
                        <p className="font-display text-[0.65rem] font-semibold uppercase tracking-wider text-text-muted mb-0.5">
                          Phone
                        </p>
                        <a
                          href="tel:18005550180"
                          className="text-sm text-text-primary hover:text-aqua transition-colors"
                        >
                          1-800-555-0180
                        </a>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-xl mt-0.5" aria-hidden="true">🏢</span>
                      <div>
                        <p className="font-display text-[0.65rem] font-semibold uppercase tracking-wider text-text-muted mb-0.5">
                          HQ
                        </p>
                        <p className="text-sm text-text-primary">
                          123 Safety Blvd, Suite 400
                          <br />
                          Chicago, IL 60601
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-xl mt-0.5" aria-hidden="true">⏱️</span>
                      <div>
                        <p className="font-display text-[0.65rem] font-semibold uppercase tracking-wider text-text-muted mb-0.5">
                          Response Time
                        </p>
                        <p className="text-sm text-text-primary">
                          Within 1 business day
                        </p>
                      </div>
                    </li>
                  </ul>
                </div>

                {/* Business Hours */}
                <div className="rounded-[var(--radius-card)] border border-border bg-bg-primary p-8">
                  <h3 className="font-display font-bold text-lg text-text-primary mb-6">
                    Business Hours
                  </h3>
                  <ul className="flex flex-col gap-3">
                    {[
                      { day: "Monday", hours: "8:00 am – 6:00 pm CT" },
                      { day: "Tuesday", hours: "8:00 am – 6:00 pm CT" },
                      { day: "Wednesday", hours: "8:00 am – 6:00 pm CT" },
                      { day: "Thursday", hours: "8:00 am – 6:00 pm CT" },
                      { day: "Friday", hours: "8:00 am – 6:00 pm CT" },
                    ].map(({ day, hours }) => (
                      <li key={day} className="flex items-center justify-between text-sm">
                        <span className="text-text-secondary">{day}</span>
                        <span className="text-text-primary font-medium">{hours}</span>
                      </li>
                    ))}
                    {[
                      { day: "Saturday", hours: "Closed" },
                      { day: "Sunday", hours: "Closed" },
                    ].map(({ day, hours }) => (
                      <li key={day} className="flex items-center justify-between text-sm">
                        <span className="text-text-secondary">{day}</span>
                        <span className="text-text-muted">{hours}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
