import { Header } from "@/components/nav/header";
import { getAuthUser } from "@/lib/auth/get-user";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();

  return (
    <>
      <Header user={user} />
      <main className="pt-[var(--height-nav)]">{children}</main>
    </>
  );
}
