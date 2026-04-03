import type { Metadata } from "next";
import Link from "next/link";

const featureMap: Record<string, { title: string; description: string; icon: string }> = {
  "jobs": {
    title: "My Jobs",
    icon: "📋",
    description: "View, manage, and track all your job postings. Filter by status, search by keyword, and take action on bids.",
  },
  "jobs/new": {
    title: "Post a Job",
    icon: "➕",
    description: "Create a new job posting with project details, scope of work, location, budget, insurance requirements, and more.",
  },
  "jobs/chat-intake": {
    title: "AI Job Intake",
    icon: "🤖",
    description: "Describe your EHS needs in a conversation and our AI assistant will create the job posting for you.",
  },
  "bids": {
    title: "My Bids",
    icon: "💼",
    description: "Track your submitted bids, view accepted proposals, manage active projects, and monitor your earnings.",
  },
  "discover": {
    title: "Discover Jobs",
    icon: "🔍",
    description: "Browse available EHS jobs matched to your expertise. Filter by budget, location, deadline, and scope of work.",
  },
  "messages": {
    title: "Messages",
    icon: "💬",
    description: "Real-time messaging with clients and consultants. Share files, track conversations, and stay connected.",
  },
  "profile": {
    title: "My Profile",
    icon: "👤",
    description: "Manage your professional profile — certifications, insurance, expertise areas, and availability.",
  },
  "settings": {
    title: "Settings",
    icon: "⚙️",
    description: "Update your email, password, notification preferences, and account settings.",
  },
  "transactions": {
    title: "Transactions",
    icon: "💰",
    description: "View your payment history, track earnings, and download invoices for completed engagements.",
  },
  "admin": {
    title: "Admin Dashboard",
    icon: "🛡️",
    description: "Platform overview — user counts, job metrics, and weekly trend analytics.",
  },
  "admin/consultants": {
    title: "Consultant Approvals",
    icon: "✅",
    description: "Review consultant applications, verify credentials and insurance, approve or deny access to the network.",
  },
  "admin/jobs": {
    title: "Job Management",
    icon: "📊",
    description: "Review all job postings, approve or reject submissions, assign consultants, and track transactions.",
  },
  "admin/clients": {
    title: "Client Management",
    icon: "🏢",
    description: "View and manage client accounts, company profiles, and platform access.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const key = slug.join("/");
  const feature = featureMap[key];
  return {
    title: feature
      ? `${feature.title} — EHSCN Dashboard`
      : "Coming Soon — EHSCN Dashboard",
    description:
      feature?.description ||
      "This dashboard feature is coming soon to the EHS Consulting Network platform.",
  };
}

export default async function DashboardComingSoon({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const key = slug.join("/");
  const feature = featureMap[key];

  const title = feature?.title ?? slug.map(s =>
    s.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
  ).join(" — ");

  return (
    <div className="max-w-[var(--width-max)] mx-auto px-6 py-20">
      <div className="max-w-lg mx-auto text-center">
        {feature && (
          <div className="text-5xl mb-6">{feature.icon}</div>
        )}

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border-hover bg-glow font-display text-xs font-medium text-aqua mb-6">
          <span className="w-2 h-2 rounded-full bg-aqua-bright animate-glow" />
          Coming Soon
        </div>

        <h1 className="font-display text-3xl font-bold">
          <span className="gradient-text">{title}</span>
        </h1>

        {feature && (
          <p className="mt-4 text-text-secondary leading-relaxed">
            {feature.description}
          </p>
        )}

        <p className="mt-6 text-sm text-text-muted">
          This feature is currently in development and will be available soon.
        </p>

        <div className="mt-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 border border-border text-text-primary font-display font-semibold text-sm rounded-[var(--radius-default)] hover:border-border-hover hover:bg-glow transition-all duration-200"
          >
            &larr; Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
