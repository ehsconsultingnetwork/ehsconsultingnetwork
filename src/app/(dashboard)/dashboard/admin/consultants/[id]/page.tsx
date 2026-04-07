import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getConsultantDetail } from '@/lib/admin/consultant-queries';
import { approveConsultant, rejectConsultant, saveAdminNotes } from '@/lib/admin/consultant-actions';
import { ProfileSection } from '@/components/profile/profile-section';
import { CertificationCard } from '@/components/profile/certification-card';
import { ExpertiseCheckboxes } from '@/components/profile/expertise-checkboxes';
import { EXPERTISE_FLAGS } from '@/lib/profile/types';

export const metadata = { title: 'Review Consultant — EHSCN Admin' };

export default async function AdminConsultantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  if (user.user_metadata?.role !== 'admin') redirect('/dashboard');

  const { profile, certifications, insurance } = await getConsultantDetail(id);
  if (!profile) notFound();

  const cp = profile.consultant_profiles;
  const activeExpertise = cp
    ? EXPERTISE_FLAGS.filter((f) => (cp as unknown as Record<string, unknown>)[f.key] === true)
    : [];

  async function approve() {
    'use server';
    await approveConsultant(id);
    redirect('/dashboard/admin/consultants?status=approved');
  }

  async function reject(formData: FormData) {
    'use server';
    const reason = formData.get('rejection_reason') as string;
    await rejectConsultant(id, reason);
    redirect('/dashboard/admin/consultants?status=rejected');
  }

  async function saveNotes(formData: FormData) {
    'use server';
    await saveAdminNotes(id, formData.get('admin_notes') as string);
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-6">
      <Link href="/dashboard/admin/consultants" className="text-sm text-text-muted hover:text-aqua transition-colors">← Back to Consultants</Link>

      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-text-primary">{profile.full_name ?? 'Unnamed Consultant'}</h1>
          {profile.company && <p className="text-text-muted mt-1">{profile.company}</p>}
          {cp?.submitted_at && (
            <p className="text-xs text-text-muted mt-1">Submitted {new Date(cp.submitted_at).toLocaleDateString()}</p>
          )}
        </div>
        <span className={`px-3 py-1.5 rounded-full text-xs font-display font-semibold ${
          cp?.approval_status === 'approved' ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-400' :
          cp?.approval_status === 'pending' ? 'bg-blue-950/40 border border-blue-500/30 text-blue-400' :
          cp?.approval_status === 'rejected' ? 'bg-red-950/40 border border-red-500/30 text-red-400' :
          'bg-bg-secondary border border-border text-text-muted'
        }`}>
          {cp?.approval_status ?? 'not submitted'}
        </span>
      </header>

      {/* Approve / Reject actions */}
      {cp?.approval_status === 'pending' && (
        <div className="flex flex-col sm:flex-row gap-3 p-5 bg-bg-card border border-border rounded-[var(--radius-lg)]">
          <form action={approve} className="flex-1">
            <button type="submit" className="w-full py-2.5 bg-aqua text-white font-display font-semibold text-sm rounded-[var(--radius-default)] hover:bg-aqua-bright transition-colors">
              Approve Consultant
            </button>
          </form>
          <form action={reject} className="flex-1 space-y-2">
            <textarea
              name="rejection_reason"
              required
              rows={2}
              placeholder="Reason for rejection (shown to consultant)…"
              className="w-full px-3 py-2 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-red-400 resize-none"
            />
            <button type="submit" className="w-full py-2.5 bg-red-500 text-white font-display font-semibold text-sm rounded-[var(--radius-default)] hover:bg-red-600 transition-colors">
              Reject
            </button>
          </form>
        </div>
      )}

      {/* Admin Notes */}
      <div className="bg-bg-card border border-amber-500/20 rounded-[var(--radius-lg)] p-5">
        <h2 className="font-display text-sm font-semibold text-amber-400 mb-3">Internal Notes (admin only)</h2>
        <form action={saveNotes} className="space-y-2">
          <textarea
            name="admin_notes"
            rows={3}
            defaultValue={cp?.admin_notes ?? ''}
            placeholder="Notes visible only to admins…"
            className="w-full px-3 py-2 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua resize-y"
          />
          <button type="submit" className="px-4 py-2 border border-border text-text-muted font-display text-sm font-semibold rounded-[var(--radius-default)] hover:bg-bg-secondary transition-colors">
            Save Notes
          </button>
        </form>
      </div>

      {/* Basic Info */}
      <ProfileSection title="Basic Info">
        <div className="space-y-1 text-sm text-text-secondary">
          <p className="font-semibold text-text-primary">{profile.full_name}</p>
          {profile.company && <p>{profile.company}</p>}
          {cp?.bio && <p className="mt-2">{cp.bio}</p>}
        </div>
      </ProfileSection>

      {/* Professional */}
      {(cp?.years_of_experience || cp?.education) && (
        <ProfileSection title="Professional">
          <div className="flex flex-wrap gap-4 text-sm text-text-secondary">
            {cp.years_of_experience && <span>{cp.years_of_experience} years experience</span>}
            {cp.education && <span>{cp.education}</span>}
            {(cp.languages?.length ?? 0) > 0 && <span>{cp.languages.join(', ')}</span>}
          </div>
        </ProfileSection>
      )}

      {/* Expertise */}
      {activeExpertise.length > 0 && (
        <ProfileSection title="Expertise">
          <ExpertiseCheckboxes profile={cp ?? {}} readOnly />
        </ProfileSection>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <ProfileSection title="Certifications">
          <div className="space-y-3">
            {certifications.map((cert) => (
              <CertificationCard key={cert.id} cert={cert} readOnly />
            ))}
          </div>
        </ProfileSection>
      )}

      {/* Insurance */}
      {insurance && (insurance.has_professional_liability || insurance.has_general_liability || insurance.has_workers_comp) && (
        <ProfileSection title="Insurance">
          <div className="space-y-2 text-sm text-text-secondary">
            {insurance.has_professional_liability && (
              <div>
                <p className="font-semibold text-text-primary">Professional Liability</p>
                {insurance.pl_provider && <p>{insurance.pl_provider} — Policy {insurance.pl_policy_number}</p>}
                {insurance.pl_coverage_amount && <p>${insurance.pl_coverage_amount.toLocaleString()} coverage</p>}
                {insurance.pl_certificate_name && <p className="text-aqua text-xs">📎 {insurance.pl_certificate_name}</p>}
              </div>
            )}
            {insurance.has_general_liability && (
              <div className="mt-2">
                <p className="font-semibold text-text-primary">General Liability</p>
                {insurance.gl_provider && <p>{insurance.gl_provider} — Policy {insurance.gl_policy_number}</p>}
                {insurance.gl_coverage_amount && <p>${insurance.gl_coverage_amount.toLocaleString()} coverage</p>}
                {insurance.gl_certificate_name && <p className="text-aqua text-xs">📎 {insurance.gl_certificate_name}</p>}
              </div>
            )}
            {insurance.has_workers_comp && <p className="text-emerald-400">✓ Workers Compensation</p>}
          </div>
        </ProfileSection>
      )}
    </div>
  );
}
