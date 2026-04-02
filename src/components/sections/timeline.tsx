import { ReleaseBadge } from "@/components/ui/badge";

// ─── Types ────────────────────────────────────────────────────────────────────

type ReleaseVariant = "feature" | "improvement" | "major" | "fix";

interface TimelineEntry {
  date: string;
  variant: ReleaseVariant;
  title: string;
  description: string;
  tags: string[];
  dotStyle: "major" | "minor";
}

interface TimelineYear {
  year: number;
  entries: TimelineEntry[];
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const TIMELINE_DATA: TimelineYear[] = [
  {
    year: 2025,
    entries: [
      {
        date: "Oct 30, 2025",
        variant: "feature",
        title: "AI-Powered Job Matching: Smarter, Faster, More Accurate",
        description:
          "Our new AI matching engine analyzes hundreds of signals — skills, certifications, industry experience, and location — to surface the best-fit consultants in seconds, dramatically reducing time-to-match for organizations.",
        tags: ["AI Matching", "Job Posting", "Consultant Discovery", "Speed"],
        dotStyle: "major",
      },
      {
        date: "Aug 12, 2025",
        variant: "major",
        title: "Multi-Regional Organization Support",
        description:
          "Enterprise organizations can now manage multiple regions, divisions, and subsidiaries under a single account — with unified reporting, role-based permissions, and region-specific compliance tracking.",
        tags: ["Enterprise", "Multi-Region", "Reporting"],
        dotStyle: "major",
      },
      {
        date: "Jun 5, 2025",
        variant: "improvement",
        title: "Enhanced Consultant Profile Verification",
        description:
          "We've upgraded our verification pipeline with real-time credential checks and document validation, giving organizations greater confidence in the professionals they engage.",
        tags: ["Verification", "Trust", "Onboarding"],
        dotStyle: "minor",
      },
    ],
  },
  {
    year: 2024,
    entries: [
      {
        date: "Nov 18, 2024",
        variant: "improvement",
        title: "Faster Job Posting: 3-Minute Post Flow",
        description:
          "A streamlined posting experience reduces the steps to publish a new job from 12 to 4, with smart defaults and auto-fill suggestions based on your organization's history.",
        tags: ["Job Posting", "UX", "Speed"],
        dotStyle: "minor",
      },
      {
        date: "Sep 5, 2024",
        variant: "major",
        title: "Performance Dashboards for Organizations & Consultants",
        description:
          "New analytics dashboards give organizations visibility into engagement rates, response times, and project outcomes — while consultants get insights into profile views and match activity.",
        tags: ["Dashboard", "Analytics"],
        dotStyle: "major",
      },
      {
        date: "Jun 20, 2024",
        variant: "fix",
        title: "Credential Verification Flow Improvements",
        description:
          "Fixed an issue where certain certification types were not properly validated during onboarding, causing delays in consultant approval. All affected accounts have been retroactively reviewed.",
        tags: ["Bug Fix", "Credentials", "Onboarding"],
        dotStyle: "minor",
      },
    ],
  },
];

// ─── Timeline Dot ─────────────────────────────────────────────────────────────

function TimelineDot({ style }: { style: "major" | "minor" }) {
  if (style === "major") {
    return (
      <span
        aria-hidden="true"
        className="absolute -left-[1.125rem] top-6 w-4 h-4 rounded-full bg-aqua shadow-[0_0_10px_rgba(54,198,170,0.6),0_0_20px_rgba(54,198,170,0.3)] border-2 border-bg-primary"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="absolute -left-[1.125rem] top-6 w-4 h-4 rounded-full border-2 border-aqua bg-bg-primary"
    />
  );
}

// ─── Timeline Card ────────────────────────────────────────────────────────────

function TimelineCard({ entry }: { entry: TimelineEntry }) {
  return (
    <li className="relative pl-8">
      <TimelineDot style={entry.dotStyle} />
      <div className="bg-bg-card border border-border rounded-[var(--radius-default)] p-6 hover:border-border-hover hover:shadow-[0_4px_24px_rgba(0,0,0,0.12)] transition-all duration-200">
        {/* Date + Badge row */}
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <time
            dateTime={entry.date}
            className="font-display text-xs font-semibold uppercase tracking-wider text-text-muted"
          >
            {entry.date}
          </time>
          <ReleaseBadge variant={entry.variant} />
        </div>

        {/* Title */}
        <h3 className="font-display font-bold text-text-primary text-lg leading-snug mb-2">
          {entry.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-text-secondary leading-relaxed mb-4">
          {entry.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {entry.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded-full text-[0.65rem] font-display font-semibold uppercase tracking-wide bg-bg-secondary text-text-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </li>
  );
}

// ─── Timeline Year Section ────────────────────────────────────────────────────

function TimelineYearSection({ yearData }: { yearData: TimelineYear }) {
  return (
    <div>
      {/* Year divider */}
      <div className="flex items-center gap-4 mb-8">
        <span className="font-display text-2xl font-extrabold text-text-primary opacity-50 select-none">
          {yearData.year}
        </span>
        <div className="flex-1 h-px bg-border" aria-hidden="true" />
      </div>

      {/* Entries */}
      <div className="relative border-l-2 border-border ml-2">
        <ul className="space-y-8 list-none pl-0 m-0">
          {yearData.entries.map((entry) => (
            <TimelineCard key={entry.title} entry={entry} />
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── Timeline (export) ────────────────────────────────────────────────────────

export function Timeline() {
  return (
    <section className="py-24 bg-bg-primary">
      <div className="max-w-[var(--width-max)] mx-auto px-8">
        <div className="max-w-3xl mx-auto space-y-16">
          {TIMELINE_DATA.map((yearData) => (
            <TimelineYearSection key={yearData.year} yearData={yearData} />
          ))}
        </div>
      </div>
    </section>
  );
}
