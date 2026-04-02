import Link from "next/link";

function formatSlug(slug: string[]): string {
  return slug
    .map((s) =>
      s
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    )
    .join(" — ");
}

export default async function ComingSoonPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const title = formatSlug(slug);

  return (
    <section className="min-h-[80vh] flex items-center justify-center relative overflow-hidden noise-overlay grid-overlay">
      {/* Background glows */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-[radial-gradient(circle,rgba(54,198,170,0.06)_0%,transparent_70%)]" />
        <div className="absolute bottom-1/3 right-1/3 w-[300px] h-[300px] bg-[radial-gradient(circle,rgba(37,112,163,0.04)_0%,transparent_70%)]" />
      </div>

      <div className="relative z-10 text-center px-6 max-w-lg">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border-hover bg-glow font-display text-xs font-medium text-aqua mb-8">
          <span className="w-2 h-2 rounded-full bg-aqua-bright animate-glow" />
          Coming Soon
        </div>

        <h1 className="font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-tight">
          <span className="gradient-text">{title}</span>
        </h1>

        <p className="mt-4 text-text-secondary leading-relaxed">
          We&rsquo;re building this page right now. In the meantime, explore
          what&rsquo;s live or get in touch — we&rsquo;d love to hear from you.
        </p>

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
