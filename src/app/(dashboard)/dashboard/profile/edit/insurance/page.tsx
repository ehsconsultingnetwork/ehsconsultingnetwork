import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getInsurance } from '@/lib/profile/queries';
import { InsuranceForm } from '@/components/profile/insurance-form';

export const metadata = { title: 'Insurance — EHSCN' };

export default async function EditInsurancePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  if (user.user_metadata?.role !== 'consultant') redirect('/dashboard');

  const insurance = await getInsurance(user.id);

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <Link href="/dashboard/profile" className="text-sm text-text-muted hover:text-aqua transition-colors">← Back to Profile</Link>
      <h1 className="font-display text-2xl font-bold mt-4 mb-8">Insurance</h1>
      <InsuranceForm insurance={insurance} />
    </div>
  );
}
