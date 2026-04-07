import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getConsultantProfile, getCertifications, getInsurance, computeCompletion } from '@/lib/profile/queries';
import { ApprovalStatusBanner } from '@/components/profile/approval-status-banner';
import { ProfileCompletionBar } from '@/components/profile/profile-completion-bar';
import { ProfileSection } from '@/components/profile/profile-section';
import { CertificationCard } from '@/components/profile/certification-card';
import { EXPERTISE_FLAGS } from '@/lib/profile/types';

export const metadata = { title: 'My Profile — EHSCN Dashboard' };

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const role = user.user_metadata?.role || 'client';
  if (role !== 'consultant') redirect('/dashboard');

  const { data: baseProfile } = await supabase
    .from('profiles')
    .select('full_name, phone, company')
    .eq('id', user.id)
    .single();

  const [profile, certifications, insurance] = await Promise.all([
    getConsultantProfile(user.id),
    getCertifications(user.id),
    getInsurance(user.id),
  ]);

  // Auto-create consultant_profiles row if missing
  if (!profile) {
    await supabase.from('consultant_profiles').upsert({ id: user.id }, { onConflict: 'id' });
  }

  const completion = computeCompletion(profile, certifications, insurance, baseProfile?.full_name ?? null);
  const incompleteSections = completion.sections.filter((s) => !s.complete).map((s) => s.name);
  const activeExpertise = EXPERTISE_FLAGS.filter(
    (f) => profile && (profile as unknown as Record<string, unknown>)[f.key] === true
  );

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-6">
      <header>
        <h1 className="font-display text-3xl font-bold text-text-primary">
          My <span className="gradient-text">Profile</span>
        </h1>
        <p className="mt-2 text-text-secondary">Build your professional EHS profile to get approved and start bidding.</p>
      </header>

      <ApprovalStatusBanner
        status={profile?.approval_status ?? 'not_submitted'}
        rejectionReason={profile?.rejection_reason}
        canSubmit={completion.canSubmit}
        incompleteSections={incompleteSections}
      />

      <ProfileCompletionBar completion={completion} />

      {/* Basic Info */}
      <ProfileSection
        title="Basic Info"
        editHref="/dashboard/profile/edit/basic"
        complete={completion.sections[0].complete}
      >
        {baseProfile?.full_name ? (
          <div className="space-y-1 text-sm text-text-secondary">
            <p className="font-semibold text-text-primary">{baseProfile.full_name}</p>
            {baseProfile.company && <p>{baseProfile.company}</p>}
            {baseProfile.phone && <p>{baseProfile.phone}</p>}
            {profile?.bio && <p className="mt-2">{profile.bio}</p>}
          </div>
        ) : (
          <p className="text-sm text-text-muted">Add your name and contact info.</p>
        )}
      </ProfileSection>

      {/* Professional */}
      <ProfileSection
        title="Professional"
        editHref="/dashboard/profile/edit/professional"
        complete={completion.sections[1].complete}
      >
        {profile?.years_of_experience || profile?.education ? (
          <div className="flex flex-wrap gap-4 text-sm text-text-secondary">
            {profile.years_of_experience && <span>{profile.years_of_experience} years experience</span>}
            {profile.education && <span>{profile.education}</span>}
            {(profile.languages?.length ?? 0) > 0 && <span>Languages: {profile.languages.join(', ')}</span>}
          </div>
        ) : (
          <p className="text-sm text-text-muted">Add your experience and education.</p>
        )}
      </ProfileSection>

      {/* Expertise */}
      <ProfileSection
        title="Expertise"
        editHref="/dashboard/profile/edit/expertise"
        complete={completion.sections[2].complete}
      >
        {activeExpertise.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {activeExpertise.map((f) => (
              <span key={f.key} className="px-2.5 py-1 rounded-full bg-aqua/10 border border-aqua/20 text-xs font-display font-medium text-aqua">
                {f.label}
              </span>
            ))}
            {(profile?.expertise_other?.length ?? 0) > 0 &&
              profile!.expertise_other.map((o) => (
                <span key={o} className="px-2.5 py-1 rounded-full bg-bg-secondary border border-border text-xs font-display text-text-muted">
                  {o}
                </span>
              ))
            }
          </div>
        ) : (
          <p className="text-sm text-text-muted">Select your EHS expertise areas.</p>
        )}
      </ProfileSection>

      {/* Industries */}
      <ProfileSection
        title="Industries Served"
        editHref="/dashboard/profile/edit/expertise"
        complete={completion.sections[3].complete}
      >
        {(profile?.industries_served?.length ?? 0) > 0 ? (
          <div className="flex flex-wrap gap-2">
            {profile!.industries_served.map((i) => (
              <span key={i} className="px-2.5 py-1 rounded-full bg-bg-secondary border border-border text-xs font-display text-text-muted">
                {i}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-text-muted">Select the industries you serve.</p>
        )}
      </ProfileSection>

      {/* Certifications */}
      <ProfileSection
        title="Certifications"
        editHref="/dashboard/profile/edit/certifications"
        complete={completion.sections[4].complete}
      >
        {certifications.length > 0 ? (
          <div className="space-y-3">
            {certifications.map((cert) => (
              <CertificationCard key={cert.id} cert={cert} readOnly />
            ))}
          </div>
        ) : (
          <p className="text-sm text-text-muted">Add your professional certifications.</p>
        )}
      </ProfileSection>

      {/* Insurance */}
      <ProfileSection
        title="Insurance"
        editHref="/dashboard/profile/edit/insurance"
        complete={completion.sections[5].complete}
      >
        {insurance?.has_professional_liability || insurance?.has_general_liability || insurance?.has_workers_comp ? (
          <div className="flex flex-wrap gap-2 text-sm text-text-secondary">
            {insurance.has_professional_liability && <span className="px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-400">Professional Liability</span>}
            {insurance.has_general_liability && <span className="px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-400">General Liability</span>}
            {insurance.has_workers_comp && <span className="px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-400">Workers Comp</span>}
          </div>
        ) : (
          <p className="text-sm text-text-muted">Add your insurance information.</p>
        )}
      </ProfileSection>

      {/* Service Area */}
      <ProfileSection
        title="Service Area"
        editHref="/dashboard/profile/edit/service-area"
        complete={completion.sections[6].complete}
      >
        {(profile?.service_locations?.length ?? 0) > 0 ? (
          <div className="text-sm text-text-secondary space-y-1">
            <p>{profile!.service_locations.join(' · ')}</p>
            {profile!.willing_to_travel && (
              <p className="text-text-muted">
                Willing to travel{profile!.travel_distance_miles ? ` up to ${profile!.travel_distance_miles} miles` : ''}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-text-muted">Add the areas you serve.</p>
        )}
      </ProfileSection>
    </div>
  );
}
