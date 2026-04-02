import Link from "next/link";

const INDUSTRIES = [
  {
    icon: "🏗️",
    title: "Construction",
    description: "OSHA compliance, site safety programs, subcontractor management",
    href: "/industries/construction",
  },
  {
    icon: "⚙️",
    title: "Manufacturing",
    description: "Process safety, machine guarding, lockout/tagout, ergonomics",
    href: "/industries/manufacturing",
  },
  {
    icon: "📦",
    title: "Logistics",
    description: "Warehouse safety, fleet compliance, DOT regulations",
    href: "/industries/logistics",
  },
  {
    icon: "⚡",
    title: "Energy",
    description: "Oil & gas, renewables, utilities, PSM compliance",
    href: "/industries/energy",
  },
  {
    icon: "🏢",
    title: "Facilities & CRE",
    description: "Property management, tenant safety, building compliance",
    href: "/industries/facilities",
  },
  {
    icon: "📊",
    title: "Insurance",
    description: "Loss control, risk underwriting, client safety surveys",
    href: "/industries/insurance",
  },
  {
    icon: "🚗",
    title: "Automotive",
    description: "Plant safety, ergonomics, supplier compliance audits",
    href: "/industries/automotive",
  },
  {
    icon: "📋",
    title: "EHS Compliance",
    description: "Regulatory affairs, permitting, environmental audits",
    href: "/industries/ehs-compliance",
  },
];

export function IndustriesGrid() {
  return (
    <section className="section-padding bg-bg-secondary">
      <div className="max-w-[var(--width-max)] mx-auto px-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <span
            className="block w-8 h-[2px]"
            style={{ background: "var(--color-aqua)" }}
            aria-hidden="true"
          />
          <span className="font-display text-xs font-bold uppercase tracking-widest text-aqua">
            Industries Served
          </span>
        </div>
        <h2 className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] leading-tight tracking-tight text-text-primary mb-4">
          Deep Expertise Across Every Sector
        </h2>
        <p className="text-text-secondary max-w-2xl mb-14 leading-relaxed">
          Our consultant network spans every major industry vertical — so you always get someone
          who speaks your language and knows your regulatory landscape.
        </p>

        {/* Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {INDUSTRIES.map((industry) => (
            <Link
              key={industry.title}
              href={industry.href}
              className="group relative block border border-border rounded-[var(--radius-default)] p-7 text-center bg-bg-card transition-all duration-300 hover:-translate-y-1 hover:border-border-hover overflow-hidden"
            >
              {/* Animated bottom border */}
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-[2px] w-full transition-transform duration-300 origin-left scale-x-0 group-hover:scale-x-100"
                style={{
                  background: "linear-gradient(to right, var(--color-aqua), var(--color-blue))",
                }}
              />

              <div className="text-3xl mb-3">{industry.icon}</div>
              <h3 className="font-display font-semibold text-sm text-text-primary mb-2">
                {industry.title}
              </h3>
              <p className="text-[0.78rem] text-text-muted leading-relaxed">
                {industry.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
