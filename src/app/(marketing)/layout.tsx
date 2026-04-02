import { Header } from "@/components/nav/header";
import { Footer } from "@/components/nav/footer";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="pt-[var(--height-nav)]">{children}</main>
      <Footer />
    </>
  );
}
