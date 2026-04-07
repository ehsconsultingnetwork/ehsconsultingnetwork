import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getCertifications } from '@/lib/profile/queries';
import { CertificationCard } from '@/components/profile/certification-card';
import { CertificationForm } from '@/components/profile/certification-form';

export const metadata = { title: 'Certifications — EHSCN' };

export default async function EditCertificationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  if (user.user_metadata?.role !== 'consultant') redirect('/dashboard');

  const certifications = await getCertifications(user.id);

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <Link href="/dashboard/profile" className="text-sm text-text-muted hover:text-aqua transition-colors">← Back to Profile</Link>
      <h1 className="font-display text-2xl font-bold mt-4 mb-8">Certifications</h1>

      <div className="space-y-4">
        {certifications.map((cert) => (
          <CertificationCard key={cert.id} cert={cert} />
        ))}
        <CertificationForm />
      </div>
    </div>
  );
}
