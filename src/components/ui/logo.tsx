import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  /** "horizontal" — icon left, text right (nav/footer)
   *  "stacked"    — icon above, text below (marquee/hero)  */
  variant?: "horizontal" | "stacked";
  /** Icon height in px (text scales proportionally) */
  iconSize?: number;
  /** Wrap in a Link to "/" */
  linked?: boolean;
  /** "dark" (default) — white "Network" text for dark backgrounds
   *  "light" — dark "Network" text for light backgrounds */
  mode?: "dark" | "light";
}

function LogoMark({ size }: { size: number }) {
  return (
    <Image
      src="/images/ehs-logo-icon.png"
      alt=""
      aria-hidden="true"
      width={Math.round(size * (2100 / 820))}
      height={size}
      style={{ height: `${size}px`, width: "auto" }}
      priority
    />
  );
}

function LogoText({ scale = 1, mode = "dark" }: { scale?: number; mode?: "dark" | "light" }) {
  const networkColor = mode === "light" ? "text-[#1a3a5c]" : "text-white";
  return (
    <div className="flex flex-col leading-none">
      <span
        className="font-display font-semibold uppercase tracking-[0.22em] text-aqua"
        style={{ fontSize: `${10 * scale}px` }}
      >
        EHS Consulting
      </span>
      <span
        className={`font-display font-extrabold uppercase tracking-[0.18em] ${networkColor}`}
        style={{ fontSize: `${18 * scale}px`, marginTop: `${2 * scale}px` }}
      >
        Network
      </span>
    </div>
  );
}

export function Logo({ variant = "horizontal", iconSize = 44, linked = true, mode = "dark" }: LogoProps) {
  const networkColor = mode === "light" ? "text-[#1a3a5c]" : "text-white";
  const scale = iconSize / 44;

  const content =
    variant === "horizontal" ? (
      <div className="flex items-center gap-3">
        <LogoMark size={iconSize} />
        <LogoText scale={scale} mode={mode} />
      </div>
    ) : (
      <div className="flex flex-col items-center gap-4">
        <LogoMark size={iconSize} />
        <div className="text-center flex flex-col leading-none items-center">
          <span
            className="font-display font-semibold uppercase tracking-[0.25em] text-aqua"
            style={{ fontSize: `${11 * scale}px` }}
          >
            EHS Consulting
          </span>
          <span
            className={`font-display font-extrabold uppercase tracking-[0.2em] ${networkColor}`}
            style={{ fontSize: `${28 * scale}px`, marginTop: `${4 * scale}px` }}
          >
            Network
          </span>
        </div>
      </div>
    );

  if (linked) {
    return (
      <Link href="/" className="flex-shrink-0">
        {content}
      </Link>
    );
  }
  return <div className="flex-shrink-0">{content}</div>;
}
