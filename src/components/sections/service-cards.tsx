import Link from "next/link";

const SERVICES = [
  {
    icon: "🛡️",
    title: "Safety Audits & Inspections",
    description:
      "Comprehensive site assessments, OSHA compliance audits, and gap analyses to identify and mitigate workplace hazards before they become incidents.",
    href: "/services/audits",
  },
  {
    icon: "🎓",
    title: "Training & Certification",
    description:
      "OSHA 10/30, HAZWOPER, confined space, fall protection, and custom safety training programs delivered on-site or virtually.",
    href: "/services/training",
  },
  {
    icon: "📄",
    title: "Policy Development",
    description:
      "Written safety programs, JSAs, SOPs, and EHS management systems tailored to your industry requirements and regulatory obligations.",
    href: "/services/policy",
  },
  {
    icon: "🌿",
    title: "Environmental Compliance",
    description:
      "Air quality, stormwater, waste management, and EPA/state regulatory compliance consulting to keep your operations in good standing.",
    href: "/services",
  },
  {
    icon: "📊",
    title: "Risk Management",
    description:
      "Quantitative risk assessments, incident investigation support, and strategic risk reduction planning for complex operations.",
    href: "/services",
  },
  {
    icon: "👥",
    title: "Consulting & Advisory",
    description:
      "Fractional EHS director services, program build-outs, and ongoing advisory retainers for organizations of every size.",
    href: "/services/consulting",
  },
];

export function ServiceCards() {
  return (
    <section className="section-padding bg-bg-secondary">
      <div className="max-w-[var(--width-max)] mx-auto px-8">
        {/* Eyebrow */}
        <div className="flex items-center gap-3 mb-4">
          <span
            className="block w-8 h-[2px]"
            style={{ background: "var(--color-aqua)" }}
            aria-hidden="true"
          />
          <span className="font-display text-xs font-bold uppercase tracking-widest text-aqua">
            Our Services
          </span>
        </div>

        <h2 className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] leading-tight tracking-tight text-text-primary mb-4">
          End-to-End EHS Solutions
        </h2>
        <p className="text-text-secondary max-w-2xl mb-14 leading-relaxed">
          From rapid audits to full program development, our vetted consultants cover every aspect
          of environmental health and safety.
        </p>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((service) => (
            <Link
              key={service.title}
              href={service.href}
              className="group block bg-bg-card border border-border rounded-[var(--radius-default)] p-10 transition-all duration-300 hover:border-border-hover hover:shadow-[0_0_30px_var(--color-glow)] hover:-translate-y-1"
            >
              {/* Icon */}
              <div
                className="w-11 h-11 rounded-[10px] flex items-center justify-center text-xl mb-6"
                style={{ background: "rgba(54,198,170,0.1)" }}
              >
                {service.icon}
              </div>

              <h3 className="font-display text-[1.05rem] font-semibold text-text-primary mb-3">
                {service.title}
              </h3>
              <p className="text-[0.85rem] text-text-secondary leading-relaxed mb-6">
                {service.description}
              </p>

              <span className="text-[0.85rem] font-display font-semibold text-aqua group-hover:text-aqua-bright transition-colors">
                Learn More →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
