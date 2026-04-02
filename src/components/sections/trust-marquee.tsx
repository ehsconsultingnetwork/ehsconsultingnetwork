const LOGOS = [
  "TURNER CONSTRUCTION",
  "GRAINGER",
  "CINTAS",
  "XPO LOGISTICS",
  "KIEWIT",
  "BECHTEL",
  "DUKE ENERGY",
  "FLUOR CORP",
  "AECOM",
  "JACOBS ENGINEERING",
];

// Duplicate for seamless loop
const LOGOS_DOUBLED = [...LOGOS, ...LOGOS];

export function TrustMarquee() {
  return (
    <section className="border-y border-border py-6 bg-bg-primary overflow-hidden">
      {/* Mask gradient — transparent at edges, opaque in middle */}
      <div
        className="relative"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
        }}
      >
        <div className="flex animate-marquee whitespace-nowrap gap-16 w-max">
          {LOGOS_DOUBLED.map((logo, i) => (
            <span
              key={i}
              className="font-display text-sm font-bold text-[rgba(0,0,0,0.18)] tracking-widest uppercase"
            >
              {logo}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
