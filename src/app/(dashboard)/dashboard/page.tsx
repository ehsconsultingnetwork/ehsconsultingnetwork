import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import {
  getClientJobCounts,
  getAvailableJobs,
  getAdminJobCounts,
} from "@/lib/jobs/queries";
import { getConsultantDashboardCounts } from "@/lib/bids/queries";

// ─── Types ───────────────────────────────────────────────────────────────────

type Role = "client" | "consultant" | "admin";

interface StatusCard {
  icon: string;
  label: string;
  value: string;
  sublabel: string;
  href?: string;
}

interface QuickAction {
  label: string;
  description: string;
  href: string;
  variant: "primary" | "outline";
  accentClass?: string;
}

interface DashboardConfig {
  subtitle: string;
  statusCards: StatusCard[];
  quickActions: QuickAction[];
}

// ─── Dashboard configs per role ───────────────────────────────────────────────

const configs: Record<Role, DashboardConfig> = {
  client: {
    subtitle: "Here's an overview of your EHS activity.",
    statusCards: [
      { icon: "📋", label: "Open Jobs",      value: "0", sublabel: "Active job postings",    href: "/dashboard/jobs"                   },
      { icon: "🔍", label: "Pending Bids",   value: "0", sublabel: "Awaiting your review",   href: "/dashboard/jobs/bids?status=pending" },
      { icon: "✅", label: "Completed",      value: "0", sublabel: "Successfully delivered", href: "/dashboard/jobs?status=completed"  },
      { icon: "💬", label: "Messages",       value: "0", sublabel: "Unread conversations"                                             },
    ],
    quickActions: [
      {
        label: "My Jobs",
        description: "View and manage all your posted jobs, bids received, and project status.",
        href: "/dashboard/jobs",
        variant: "primary",
      },
      {
        label: "Post a New Job",
        description: "Describe your EHS need and get matched with a vetted professional.",
        href: "/dashboard/jobs/new",
        variant: "outline",
      },
      {
        label: "AI Job Intake",
        description: "Chat with our AI assistant to create a job posting in ~90 seconds.",
        href: "/dashboard/jobs/new",
        variant: "outline",
        accentClass: "border-border-hover bg-glow",
      },
    ],
  },

  consultant: {
    subtitle: "Here's your consulting activity.",
    statusCards: [
      { icon: "🔍", label: "Available Jobs", value: "0", sublabel: "Matching your expertise", href: "/dashboard/discover"              },
      { icon: "💼", label: "Active Bids",    value: "0", sublabel: "Proposals submitted",     href: "/dashboard/bids?status=pending"   },
      { icon: "🛠", label: "Active Projects", value: "0", sublabel: "Awarded and in progress", href: "/dashboard/bids?status=accepted" },
      { icon: "✅", label: "Completed",      value: "0", sublabel: "Delivered engagements",    href: "/dashboard/bids?status=accepted" },
    ],
    quickActions: [
      {
        label: "Discover Jobs",
        description: "Find EHS opportunities that match your expertise.",
        href: "/dashboard/discover",
        variant: "primary",
      },
      {
        label: "My Bids",
        description: "Track your submitted proposals and active projects.",
        href: "/dashboard/bids",
        variant: "outline",
      },
      {
        label: "My Profile",
        description: "Build your profile and submit for admin approval to start bidding.",
        href: "/dashboard/profile",
        variant: "outline",
      },
    ],
  },

  admin: {
    subtitle: "Platform overview and management.",
    quickActions: [
      {
        label: "Pending Review",
        description: "Start with jobs awaiting moderation and approval.",
        href: "/dashboard/admin/jobs?status=pending",
        variant: "primary",
      },
      {
        label: "All Jobs",
        description: "Monitor every posting and its current lifecycle status.",
        href: "/dashboard/admin/jobs?status=all",
        variant: "outline",
      },
      {
        label: "Active Engagements",
        description: "Focus on projects that are already underway.",
        href: "/dashboard/admin/jobs?status=in_progress",
        variant: "outline",
      },
    ],
    statusCards: [
      { icon: "👥", label: "Total Users",        value: "0", sublabel: "Registered accounts"     },
      { icon: "📋", label: "Active Jobs",         value: "0", sublabel: "Open job postings"       },
      { icon: "✅", label: "Pending Approvals",   value: "0", sublabel: "Consultant applications" },
      { icon: "💰", label: "This Month",          value: "$0", sublabel: "Platform activity"      },
    ],
  },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusCardGrid({ cards }: { cards: StatusCard[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const inner = (
          <>
            <span className="text-2xl" aria-hidden="true">{card.icon}</span>
            <div>
              <p className="font-display text-3xl font-bold text-text-primary leading-none mb-1">
                {card.value}
              </p>
              <p className="font-body text-sm font-semibold text-text-primary">{card.label}</p>
              <p className="font-body text-xs text-text-muted mt-0.5">{card.sublabel}</p>
            </div>
          </>
        );
        const sharedClass =
          "bg-bg-card border border-border rounded-[var(--radius-lg)] p-6 flex flex-col gap-3 transition-colors hover:border-border-hover";
        return card.href ? (
          <a
            key={card.label}
            href={card.href}
            className={`${sharedClass} hover:bg-glow hover:shadow-[0_0_16px_var(--color-glow)]`}
          >
            {inner}
          </a>
        ) : (
          <div key={card.label} className={sharedClass}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}

function QuickActionCards({ actions }: { actions: QuickAction[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {actions.map((action) => (
        <a
          key={action.href}
          href={action.href}
          className={[
            "group flex flex-col gap-4 p-6 rounded-[var(--radius-lg)] border transition-all duration-200",
            "hover:border-border-hover hover:bg-glow hover:shadow-[0_0_24px_var(--color-glow)]",
            action.accentClass
              ? action.accentClass
              : "bg-bg-card border-border",
          ].join(" ")}
        >
          <div className="flex items-start justify-between gap-2">
            <Button
              variant={action.variant}
              className="pointer-events-none text-sm px-4 py-2"
              tabIndex={-1}
              aria-hidden="true"
            >
              {action.label}
            </Button>
            <span
              className="text-text-muted group-hover:text-aqua-bright transition-colors duration-200 mt-1"
              aria-hidden="true"
            >
              →
            </span>
          </div>
          <p className="font-body text-sm text-text-secondary leading-relaxed">
            {action.description}
          </p>
        </a>
      ))}
    </div>
  );
}

function EmptyActivity() {
  return (
    <div className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-12 flex flex-col items-center gap-4 text-center">
      <div
        className="w-16 h-16 rounded-full bg-bg-secondary border border-border flex items-center justify-center"
        aria-hidden="true"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-text-muted"
        >
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <path d="M9 12h6M9 16h4" />
        </svg>
      </div>
      <div>
        <p className="font-body text-sm text-text-muted">
          Recent activity will appear here as jobs and bids move through the workflow.
        </p>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const role: Role = (user.user_metadata?.role as Role) || "client";

  const name: string =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    "there";

  // Clone the config so we can inject live values
  const config: DashboardConfig = {
    ...configs[role],
    statusCards: [...configs[role].statusCards],
  };

  // Inject real counts per role
  if (role === "client") {
    const counts = await getClientJobCounts(user.id);
    // Pending Bids = sum of bids on this client's jobs (across all jobs)
    const { count: pendingBidsCount } = await supabase
      .from("bids")
      .select("id, jobs!inner(client_id)", { count: "exact", head: true })
      .eq("status", "pending")
      .eq("jobs.client_id", user.id);

    config.statusCards[0] = {
      ...config.statusCards[0],
      value: String((counts.pending || 0) + (counts.approved || 0) + (counts.in_progress || 0)),
    };
    config.statusCards[1] = {
      ...config.statusCards[1],
      value: String(pendingBidsCount || 0),
    };
    config.statusCards[2] = {
      ...config.statusCards[2],
      value: String(counts.completed || 0),
    };
  } else if (role === "consultant") {
    const availableJobs = await getAvailableJobs(undefined, user.id);
    const consultantCounts = await getConsultantDashboardCounts(user.id);
    config.statusCards[0] = {
      ...config.statusCards[0],
      value: String(availableJobs.length),
    };
    config.statusCards[1] = {
      ...config.statusCards[1],
      value: String(consultantCounts.pendingBids),
    };
    config.statusCards[2] = {
      ...config.statusCards[2],
      value: String(consultantCounts.activeProjects),
    };
    config.statusCards[3] = {
      ...config.statusCards[3],
      value: String(consultantCounts.completedProjects),
    };
  } else if (role === "admin") {
    const jobCounts = await getAdminJobCounts();
    config.statusCards[1] = {
      ...config.statusCards[1],
      value: String(jobCounts.approved + jobCounts.in_progress),
    };
    config.statusCards[2] = {
      ...config.statusCards[2],
      value: String(jobCounts.pending),
    };
  }

  const headingLabel =
    role === "admin" ? "Admin Dashboard" : `Welcome back, ${name}`;

  return (
    <div className="bg-bg-secondary min-h-[calc(100vh-var(--height-nav))]">
      <div className="max-w-[var(--width-max)] mx-auto px-6 py-12 flex flex-col gap-10">

        {/* Welcome */}
        <header className="flex flex-col gap-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-text-primary leading-tight">
            {role === "admin" ? (
              <span className="gradient-text">{headingLabel}</span>
            ) : (
              <>
                Welcome back,{" "}
                <span className="gradient-text">{name}</span>
              </>
            )}
          </h1>
          <p className="font-body text-text-secondary text-base">
            {config.subtitle}
          </p>
        </header>

        {/* Status cards */}
        <section aria-label="Activity summary">
          <StatusCardGrid cards={config.statusCards} />
        </section>

        {/* Quick actions */}
        <section aria-label="Quick actions">
          <h2 className="font-display text-lg font-semibold text-text-primary mb-4">
            Quick Actions
          </h2>
          <QuickActionCards actions={config.quickActions} />
        </section>

        {/* Recent activity */}
        <section aria-label="Recent activity">
          <h2 className="font-display text-lg font-semibold text-text-primary mb-4">
            Recent Activity
          </h2>
          <EmptyActivity />
        </section>

      </div>
    </div>
  );
}
