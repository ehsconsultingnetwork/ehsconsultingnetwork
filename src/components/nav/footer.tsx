import Link from "next/link";
import Image from "next/image";

const SERVICES_LINKS = [
  { label: "Safety Audits", href: "/services/audits" },
  { label: "Training", href: "/services/training" },
  { label: "Policy Development", href: "/services/policy" },
  { label: "Consulting", href: "/services/consulting" },
];

const COMPANY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Case Studies", href: "/resources/case-studies" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

const RESOURCES_LINKS = [
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/resources" },
  { label: "Events", href: "/resources/events" },
  { label: "For Consultants", href: "/consultants" },
  { label: "Referral Program", href: "/referral" },
];

export function Footer() {
  return (
    <footer className="bg-bg-secondary border-t border-border">
      <div className="max-w-[var(--width-max)] mx-auto pt-16 pb-8 px-8">
        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-12 mb-12">
          {/* Column 1 — Brand */}
          <div>
            <Link href="/" className="inline-block mb-5">
              <Image
                src="/images/ehs-logo-color.png"
                alt="EHS Consulting Network"
                height={40}
                width={200}
                style={{ height: "40px", width: "auto" }}
              />
            </Link>
            <p className="text-[0.825rem] text-text-secondary leading-relaxed font-body max-w-xs">
              The EHS Consulting Network connects organizations with vetted
              safety professionals for audits, training, compliance, and
              consulting — nationwide.
            </p>
          </div>

          {/* Column 2 — Services */}
          <div>
            <h4 className="font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-4">
              Services
            </h4>
            <ul className="flex flex-col gap-2.5">
              {SERVICES_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[0.825rem] text-text-secondary hover:text-aqua transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Company */}
          <div>
            <h4 className="font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-4">
              Company
            </h4>
            <ul className="flex flex-col gap-2.5">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[0.825rem] text-text-secondary hover:text-aqua transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Resources */}
          <div>
            <h4 className="font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-4">
              Resources
            </h4>
            <ul className="flex flex-col gap-2.5">
              {RESOURCES_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[0.825rem] text-text-secondary hover:text-aqua transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom row */}
        <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[0.8rem] text-text-muted font-body">
            &copy; 2026 EHS Consulting Network. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/terms"
              className="text-[0.8rem] text-text-muted hover:text-aqua transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href="/privacy"
              className="text-[0.8rem] text-text-muted hover:text-aqua transition-colors"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
