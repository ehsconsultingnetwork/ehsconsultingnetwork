import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left branding panel — hidden on mobile, visible lg+ */}
      <div
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col items-center justify-center p-12"
        style={{ background: "linear-gradient(135deg, var(--color-aqua), var(--color-blue))" }}
      >
        {/* Noise texture overlay */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
            backgroundRepeat: "repeat",
            backgroundSize: "200px 200px",
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center text-center max-w-sm">
          {/* Logo */}
          <Link href="/" className="inline-block mb-10">
            <Image
              src="/images/ehs-logo-white.png"
              alt="EHS Consulting Network"
              width={220}
              height={50}
              style={{ height: "48px", width: "auto" }}
              priority
            />
          </Link>

          {/* Heading */}
          <h2 className="font-display text-3xl font-bold text-white mb-3 leading-tight">
            The EHS Consulting Network
          </h2>
          <p className="font-body text-white/75 text-base mb-10 leading-relaxed">
            Vetted EHS Professionals, Nationwide
          </p>

          {/* Feature bullets */}
          <ul className="flex flex-col gap-4 w-full text-left">
            {[
              "500+ vetted EHS professionals",
              "Coverage across all 50 states",
              "No contracts, no placement fees",
            ].map((point) => (
              <li key={point} className="flex items-start gap-3">
                {/* Check icon */}
                <span className="flex-shrink-0 mt-0.5 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                  <svg
                    width="11"
                    height="9"
                    viewBox="0 0 11 9"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M1 4.5L4 7.5L10 1"
                      stroke="white"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="font-body text-white/90 text-sm leading-snug">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center bg-bg-secondary p-6">
        {children}
      </div>
    </div>
  );
}
