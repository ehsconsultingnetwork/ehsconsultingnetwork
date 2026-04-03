import type { Metadata } from "next";
import Link from "next/link";

const pageMap: Record<string, { title: string; description: string; icon: string }> = {
  // Services
  "services": {
    title: "Our Services",
    icon: "🛡️",
    description: "Comprehensive EHS solutions — from one-time safety audits to ongoing compliance programs. Explore everything EHSCN offers.",
  },
  "services/audits": {
    title: "Safety Audits & Inspections",
    icon: "📋",
    description: "Mock OSHA inspections, safety walkthroughs, and comprehensive compliance audits by certified professionals.",
  },
  "services/training": {
    title: "Training & Certification",
    icon: "🎓",
    description: "OSHA 10/30, confined space, fall protection, forklift certification, and custom safety training programs.",
  },
  "services/policy": {
    title: "Policy Development",
    icon: "📄",
    description: "Written safety plans, emergency action plans, JSAs, and complete EHS program documentation.",
  },
  "services/consulting": {
    title: "Consulting & Advisory",
    icon: "👥",
    description: "Ongoing EHS program management, fractional EHS director services, and strategic safety consulting.",
  },
  // Industries
  "industries": {
    title: "Industries We Serve",
    icon: "🏢",
    description: "EHSCN serves construction, manufacturing, logistics, energy, facilities, insurance, automotive, and more — across all 50 states.",
  },
  "industries/construction": {
    title: "Construction Safety",
    icon: "🏗️",
    description: "OSHA compliance, site safety plans, fall protection programs, and construction-specific training for general contractors and subs.",
  },
  "industries/manufacturing": {
    title: "Manufacturing Safety",
    icon: "⚙️",
    description: "Process safety management, machine guarding, lockout/tagout, ergonomics, and industrial hygiene for manufacturing facilities.",
  },
  "industries/logistics": {
    title: "Logistics & Warehousing",
    icon: "📦",
    description: "Warehouse safety programs, fleet compliance, forklift training, and distribution center safety audits.",
  },
  "industries/energy": {
    title: "Energy & Utilities",
    icon: "⚡",
    description: "Oil & gas safety, renewable energy compliance, utility safety programs, and HAZWOPER training.",
  },
  "industries/facilities": {
    title: "Facilities & Commercial Real Estate",
    icon: "🏢",
    description: "Property management safety, tenant safety programs, building compliance, and facility risk assessments.",
  },
  "industries/insurance": {
    title: "Insurance & Loss Control",
    icon: "📊",
    description: "Loss control surveys, risk underwriting support, safety program audits, and claims reduction consulting.",
  },
  "industries/automotive": {
    title: "Automotive Safety",
    icon: "🚗",
    description: "Plant safety programs, ergonomic assessments, paint booth compliance, and automotive manufacturing safety.",
  },
  "industries/ehs-compliance": {
    title: "EHS Compliance",
    icon: "📋",
    description: "Regulatory compliance management, permitting assistance, environmental audits, and multi-state compliance programs.",
  },
  // Resources
  "resources/case-studies": {
    title: "Case Studies",
    icon: "📖",
    description: "Real results from real engagements — see how EHSCN consultants have helped organizations improve safety and compliance.",
  },
  "resources/podcast": {
    title: "The EHS Podcast",
    icon: "🎙️",
    description: "Conversations with safety leaders, industry trends, career advice, and insights from the EHS consulting world.",
  },
  "resources/events": {
    title: "Events & Webinars",
    icon: "📅",
    description: "Upcoming safety conferences, EHSCN webinars, training events, and industry networking opportunities.",
  },
  // Company
  "about": {
    title: "About EHSCN",
    icon: "🌐",
    description: "The EHS Consulting Network connects organizations with vetted safety professionals. Learn about our mission, team, and how we're changing EHS consulting.",
  },
  "consultants": {
    title: "For Consultants",
    icon: "👤",
    description: "Join a network of 500+ vetted EHS professionals. Set your own rates, choose your engagements, and grow your practice with EHSCN.",
  },
  "careers": {
    title: "Careers at EHSCN",
    icon: "💼",
    description: "Join our team and help reshape how organizations access EHS expertise. View open positions.",
  },
  "referral": {
    title: "Referral Program",
    icon: "🤝",
    description: "Know a company that needs EHS support or a consultant looking for work? Earn rewards through our referral program.",
  },
  // Legal
  "terms": {
    title: "Terms of Service",
    icon: "📜",
    description: "Our terms of service governing use of the EHSCN platform.",
  },
  "privacy": {
    title: "Privacy Policy",
    icon: "🔒",
    description: "How we collect, use, and protect your personal information.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const key = slug.join("/");
  const page = pageMap[key];
  return {
    title: page
      ? `${page.title} — EHS Consulting Network`
      : "Coming Soon — EHS Consulting Network",
    description:
      page?.description ||
      "This page is coming soon to the EHS Consulting Network platform.",
  };
}

export default async function ComingSoonPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const key = slug.join("/");
  const page = pageMap[key];

  const title = page?.title ?? slug.map(s =>
    s.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
  ).join(" — ");

  return (
    <section className="min-h-[80vh] flex items-center justify-center relative overflow-hidden noise-overlay grid-overlay">
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-[radial-gradient(circle,rgba(54,198,170,0.06)_0%,transparent_70%)]" />
        <div className="absolute bottom-1/3 right-1/3 w-[300px] h-[300px] bg-[radial-gradient(circle,rgba(37,112,163,0.04)_0%,transparent_70%)]" />
      </div>

      <div className="relative z-10 text-center px-6 max-w-lg">
        {page && (
          <div className="text-5xl mb-6">{page.icon}</div>
        )}

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border-hover bg-glow font-display text-xs font-medium text-aqua mb-8">
          <span className="w-2 h-2 rounded-full bg-aqua-bright animate-glow" />
          Coming Soon
        </div>

        <h1 className="font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-tight">
          <span className="gradient-text">{title}</span>
        </h1>

        {page && (
          <p className="mt-4 text-text-secondary leading-relaxed">
            {page.description}
          </p>
        )}

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-8 py-4 bg-amber text-white font-display font-semibold text-sm rounded-[var(--radius-default)] shadow-[0_4px_20px_rgba(212,127,46,0.3)] hover:bg-amber-bright hover:-translate-y-0.5 transition-all duration-200"
          >
            Get in Touch <span>&rarr;</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-4 border border-[rgba(0,0,0,0.1)] text-text-primary font-display font-semibold text-sm rounded-[var(--radius-default)] hover:border-border-hover hover:bg-glow transition-all duration-200"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
