import Image from "next/image";
import Link from "next/link";

export function TrustMarquee() {
  return (
    <section className="border-y border-border py-16 bg-bg-primary flex items-center justify-center">
      <Link href="/">
        <Image
          src="/images/ehs-logo-icon.png"
          alt="EHS Consulting Network"
          width={320}
          height={125}
          style={{ height: "125px", width: "auto" }}
        />
      </Link>
    </section>
  );
}
