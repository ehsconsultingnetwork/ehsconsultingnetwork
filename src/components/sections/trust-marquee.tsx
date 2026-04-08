import { Logo } from "@/components/ui/logo";

export function TrustMarquee() {
  return (
    <section className="border-y border-border py-16 bg-bg-primary flex items-center justify-center">
      <Logo variant="stacked" iconSize={160} linked />
    </section>
  );
}
