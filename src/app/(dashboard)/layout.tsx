import { Header } from "@/components/nav/header";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="pt-[var(--height-nav)]">{children}</main>
    </>
  );
}
