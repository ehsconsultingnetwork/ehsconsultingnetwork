import Link from "next/link";

export default function NotFound() {
  return (
    <section className="min-h-[80vh] flex items-center justify-center relative overflow-hidden noise-overlay grid-overlay">
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-[radial-gradient(circle,rgba(54,198,170,0.06)_0%,transparent_70%)]" />
        <div className="absolute bottom-1/3 right-1/3 w-[300px] h-[300px] bg-[radial-gradient(circle,rgba(37,112,163,0.04)_0%,transparent_70%)]" />
      </div>

      <div className="relative z-10 text-center px-6 max-w-lg">
        <div
          className="font-display font-extrabold leading-none mb-4"
          style={{ fontSize: "clamp(5rem, 15vw, 9rem)" }}
          aria-hidden="true"
        >
          <span className="gradient-text">404</span>
        </div>

        <h1 className="font-display text-[clamp(1.5rem,3vw,2.25rem)] font-bold text-text-primary mb-4">
          Page Not Found
        </h1>

        <p className="text-text-secondary leading-relaxed mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-4 bg-amber text-white font-display font-semibold text-sm rounded-[var(--radius-default)] shadow-[0_4px_20px_rgba(212,127,46,0.3)] hover:bg-amber-bright hover:-translate-y-0.5 transition-all duration-200"
          >
            Go Home
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-8 py-4 border border-[rgba(0,0,0,0.1)] text-text-primary font-display font-semibold text-sm rounded-[var(--radius-default)] hover:border-border-hover hover:bg-glow transition-all duration-200"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
