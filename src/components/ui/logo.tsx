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
}

const MONTSERRAT = "var(--font-montserrat), 'Montserrat', sans-serif";
// Brand colors from EHS_Color_Palette.png
const BRAND_LIGHT_BLUE = "#2d80b9";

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

/** Text block matching the brand background asset exactly:
 *  "EHS Consulting" — bold, white, mixed case
 *  "NETWORK"        — regular, brand light blue, wide tracking, all caps
 */
function LogoText({ scale = 1 }: { scale?: number }) {
  return (
    <div style={{ fontFamily: MONTSERRAT, lineHeight: 1, display: "flex", flexDirection: "column" }}>
      <span
        style={{
          fontWeight: 700,
          color: "#ffffff",
          fontSize: `${18 * scale}px`,
        }}
      >
        EHS Consulting
      </span>
      <span
        style={{
          fontWeight: 400,
          color: BRAND_LIGHT_BLUE,
          fontSize: `${11 * scale}px`,
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          marginTop: `${3 * scale}px`,
        }}
      >
        Network
      </span>
    </div>
  );
}

export function Logo({ variant = "horizontal", iconSize = 44, linked = true }: LogoProps) {
  const scale = iconSize / 44;

  const content =
    variant === "horizontal" ? (
      <div style={{ display: "flex", alignItems: "center", gap: `${10 * scale}px` }}>
        <LogoMark size={iconSize} />
        <LogoText scale={scale} />
      </div>
    ) : (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: `${16 * scale}px` }}>
        <LogoMark size={iconSize} />
        <div style={{ textAlign: "center", fontFamily: MONTSERRAT, lineHeight: 1 }}>
          <div style={{ fontWeight: 700, color: "#ffffff", fontSize: `${22 * scale}px` }}>
            EHS Consulting
          </div>
          <div
            style={{
              fontWeight: 400,
              color: BRAND_LIGHT_BLUE,
              fontSize: `${13 * scale}px`,
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              marginTop: `${5 * scale}px`,
            }}
          >
            Network
          </div>
        </div>
      </div>
    );

  if (linked) {
    return (
      <Link href="/" style={{ flexShrink: 0, textDecoration: "none" }}>
        {content}
      </Link>
    );
  }
  return <div style={{ flexShrink: 0 }}>{content}</div>;
}
