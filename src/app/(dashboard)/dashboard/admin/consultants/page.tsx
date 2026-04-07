import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getConsultantsByStatus, getConsultantCounts } from '@/lib/admin/consultant-queries';
import { ConsultantCard } from '@/components/admin/consultant-card';

export const metadata = { title: 'Consultant Approvals — EHSCN Admin' };

const TABS = [
  { key: 'pending',  label: 'Pending Review' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
] as const;

type TabKey = typeof TABS[number]['key'];

export default async function AdminConsultantsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  if (user.user_metadata?.role !== 'admin') redirect('/dashboard');

  const activeTab: TabKey = (TABS.find((t) => t.key === status)?.key) ?? 'pending';
  const [consultants, counts] = await Promise.all([
    getConsultantsByStatus(activeTab),
    getConsultantCounts(),
  ]);

  return (
    <div className="max-w-[var(--width-max)] mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">
          Consultant <span className="gradient-text">Approvals</span>
        </h1>
        <p className="mt-2 text-text-secondary">Review and approve consultant applications.</p>
      </div>

      <div className="mb-6 border-b border-border">
        <div className="flex gap-1">
          {TABS.map((tab) => {
            const count = counts[tab.key];
            const isActive = activeTab === tab.key;
            return (
              <Link
                key={tab.key}
                href={`/dashboard/admin/consultants?status=${tab.key}`}
                className={`px-4 py-3 font-display text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  isActive ? 'border-aqua text-text-primary' : 'border-transparent text-text-muted hover:text-text-primary'
                }`}
              >
                {tab.label} <span className="text-text-muted">({count})</span>
              </Link>
            );
          })}
        </div>
      </div>

      {consultants.length === 0 ? (
        <div className="bg-bg-card border border-border rounded-[var(--radius-lg)] p-12 text-center">
          <p className="text-text-muted text-sm">No {activeTab} applications.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {consultants.map((c) => (
            <ConsultantCard key={c.id} consultant={c} />
          ))}
        </div>
      )}
    </div>
  );
}
