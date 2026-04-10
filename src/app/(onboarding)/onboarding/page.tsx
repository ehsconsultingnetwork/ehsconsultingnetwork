// src/app/(onboarding)/onboarding/page.tsx
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getConsultantProfile, getCertifications, getInsurance } from '@/lib/profile/queries';
import { OnboardingProgress } from '@/components/onboarding/onboarding-progress';
import { StepCoreProfile } from '@/components/onboarding/step-core-profile';
import { StepCredentials } from '@/components/onboarding/step-credentials';
import { StepDocuments } from '@/components/onboarding/step-documents';

export const metadata = { title: 'Profile Setup — EHSCN' };

export default async function OnboardingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const role = user.user_metadata?.role;
  if (role !== 'consultant') redirect('/dashboard');

  const { data: baseProfile } = await supabase
    .from('profiles')
    .select('full_name, phone')
    .eq('id', user.id)
    .single();

  // Auto-create consultant_profiles row if missing
  const [profile, certifications, insurance] = await Promise.all([
    getConsultantProfile(user.id),
    getCertifications(user.id),
    getInsurance(user.id),
  ]);

  if (!profile) {
    await supabase.from('consultant_profiles').upsert({ id: user.id }, { onConflict: 'id' });
  }

  // Determine current step based on profile completion:
  // Step 1: basic info not yet done (no name + service_locations + industries)
  // Step 2: basic done but no certifications
  // Step 3: certs done but no insurance
  // Done: all complete → redirect to dashboard
  const hasBasic = !!(
    baseProfile?.full_name &&
    profile?.service_locations?.length &&
    profile?.industries_served?.length
  );
  const hasCerts = certifications.length > 0;
  const hasInsurance = !!(
    insurance?.has_general_liability ||
    insurance?.has_professional_liability ||
    insurance?.has_workers_comp
  );

  if (hasBasic && hasCerts && hasInsurance) {
    redirect('/dashboard');
  }

  const currentStep: 1 | 2 | 3 = !hasBasic ? 1 : !hasCerts ? 2 : 3;

  return (
    <div>
      <OnboardingProgress currentStep={currentStep} />
      {currentStep === 1 && <StepCoreProfile />}
      {currentStep === 2 && <StepCredentials />}
      {currentStep === 3 && <StepDocuments />}
    </div>
  );
}
