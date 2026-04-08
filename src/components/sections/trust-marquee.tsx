import Image from "next/image";

export function TrustMarquee() {
  return (
    <section className="border-y border-border py-16 bg-bg-primary flex items-center justify-center">
      <Image
        src="/images/ehs-logo-color.png"
        alt="EHS Consulting Network"
        width={320}
        height={228}
        style={{ width: "320px", height: "auto" }}
        priority
      />
    </section>
  );
}
