import Image from "next/image";

export default function MarketingLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary">
      <div className="flex flex-col items-center gap-6 animate-pulse">
        <Image
          src="/images/ehs-logo-color.png"
          alt="EHS Consulting Network"
          width={200}
          height={46}
          style={{ height: "46px", width: "auto" }}
          priority
        />
        {/* Spinner */}
        <div className="w-8 h-8 rounded-full border-2 border-border border-t-aqua animate-spin" style={{ animationDuration: "0.8s" }} />
      </div>
    </div>
  );
}
