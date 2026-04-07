import { Header } from "@/components/nav/header";
import { Footer } from "@/components/nav/footer";
import { getAuthUser } from "@/lib/auth/get-user";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();

  return (
    <>
      <Header user={user} />
      <main className="pt-[var(--height-nav)]">{children}</main>
      <Footer />
    </>
  );
}
