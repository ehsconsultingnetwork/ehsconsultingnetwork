// src/lib/profile/queries.ts
import { createClient } from '@/lib/supabase/server';
import type { ConsultantProfile, Certification, Insurance, ProfileCompletion } from './types';

export async function getConsultantProfile(userId: string): Promise<ConsultantProfile | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('consultant_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) {
    console.error('getConsultantProfile error:', error);
    return null;
  }
  return data as ConsultantProfile | null;
}

export async function getCertifications(userId: string): Promise<Certification[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('consultant_certifications')
    .select('*')
    .eq('consultant_id', userId)
    .order('created_at', { ascending: false });
  if (error) {
    console.error('getCertifications error:', error);
    return [];
  }
  return (data ?? []) as Certification[];
}

export async function getInsurance(userId: string): Promise<Insurance | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('consultant_insurance')
    .select('*')
    .eq('consultant_id', userId)
    .maybeSingle();
  if (error) {
    console.error('getInsurance error:', error);
    return null;
  }
  return data as Insurance | null;
}

export function computeCompletion(
  profile: ConsultantProfile | null,
  certifications: Certification[],
  insurance: Insurance | null,
  fullName: string | null,
): ProfileCompletion {
  const hasName = !!(fullName?.trim());
  const hasExpertise =
    profile
      ? Object.keys(profile).some(
          (k) => k.startsWith('exp_') && (profile as unknown as Record<string, unknown>)[k] === true
        ) || (profile.expertise_other?.length ?? 0) > 0
      : false;
  const hasCert = certifications.length > 0;
  const hasInsurance = !!(insurance?.has_professional_liability || insurance?.has_general_liability);

  const sections = [
    { name: 'Basic Info',     weight: 20, complete: hasName },
    { name: 'Professional',   weight: 15, complete: !!(profile?.years_of_experience || profile?.education) },
    { name: 'Expertise',      weight: 25, complete: hasExpertise },
    { name: 'Industries',     weight: 10, complete: (profile?.industries_served?.length ?? 0) > 0 },
    { name: 'Certifications', weight: 15, complete: hasCert },
    { name: 'Insurance',      weight: 10, complete: hasInsurance },
    { name: 'Service Area',   weight: 5,  complete: (profile?.service_locations?.length ?? 0) > 0 },
  ];

  const percentage = sections.reduce((sum, s) => sum + (s.complete ? s.weight : 0), 0);
  const canSubmit = hasName && hasExpertise && (hasCert || hasInsurance);

  return { percentage, sections, canSubmit };
}
