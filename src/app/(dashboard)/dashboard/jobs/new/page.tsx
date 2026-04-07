import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { JobIntakePage } from "@/components/jobs/job-intake-page";
import Link from "next/link";

export const metadata = {
  title: "Post a Job — EHSCN Dashboard",
};

export default async function NewJobPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const role = user.user_metadata?.role || "client";
  if (role !== "client") redirect("/dashboard");

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-8">
        <Link
          href="/dashboard/jobs"
          className="text-sm text-text-muted hover:text-aqua transition-colors"
        >
          ← Back to My Jobs
        </Link>
        <h1 className="mt-4 font-display text-3xl font-bold">
          Post a <span className="gradient-text">New Job</span>
        </h1>
        <p className="mt-2 text-text-secondary">
          Chat with our AI assistant — it&rsquo;ll fill the form as you describe your project.
        </p>
      </div>

      <JobIntakePage />
    </div>
  );
}
