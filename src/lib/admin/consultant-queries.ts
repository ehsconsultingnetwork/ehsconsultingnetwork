// src/lib/admin/consultant-queries.ts
import { createClient } from '@/lib/supabase/server';
import type { ConsultantProfile, Certification, Insurance } from '@/lib/profile/types';

export interface ConsultantWithProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  company: string | null;
  consultant_profiles: ConsultantProfile | null;
}

export async function getConsultantsByStatus(
  status: 'pending' | 'approved' | 'rejected' | 'not_submitted',
): Promise<ConsultantWithProfile[]> {
  const supabase = await createClient();
  // Query consultant_profiles first (filtered by status), then join profiles.
  // Filtering on the parent table via .eq('related_table.col', val) only nulls
  // out the embedded object — it does not filter out parent rows. Querying the
  // child table directly gives a correct WHERE on approval_status.
  const { data, error } = await supabase
    .from('consultant_profiles')
    .select('*, profiles!inner(id, full_name, company)')
    .eq('approval_status', status)
    .order('submitted_at', { ascending: true });

  if (error) {
    console.error('getConsultantsByStatus error:', error);
    return [];
  }

  // Reshape to ConsultantWithProfile
  return ((data ?? []) as unknown as Array<Record<string, unknown>>).map((row) => {
    const profile = row.profiles as Record<string, unknown>;
    return {
      id: profile.id as string,
      full_name: profile.full_name as string | null,
      email: null,
      company: profile.company as string | null,
      consultant_profiles: row as unknown as ConsultantProfile,
    };
  });
}

export async function getConsultantDetail(consultantId: string): Promise<{
  profile: ConsultantWithProfile | null;
  certifications: Certification[];
  insurance: Insurance | null;
}> {
  const supabase = await createClient();

  const [profileRes, certsRes, insuranceRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, full_name, company, consultant_profiles(*)')
      .eq('id', consultantId)
      .maybeSingle(),
    supabase
      .from('consultant_certifications')
      .select('*')
      .eq('consultant_id', consultantId)
      .order('created_at', { ascending: false }),
    supabase
      .from('consultant_insurance')
      .select('*')
      .eq('consultant_id', consultantId)
      .maybeSingle(),
  ]);

  return {
    profile: profileRes.data as ConsultantWithProfile | null,
    certifications: (certsRes.data ?? []) as Certification[],
    insurance: insuranceRes.data as Insurance | null,
  };
}

export async function getConsultantCounts(): Promise<{
  pending: number;
  approved: number;
  rejected: number;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('consultant_profiles')
    .select('approval_status');

  if (error || !data) return { pending: 0, approved: 0, rejected: 0 };

  return data.reduce(
    (acc, row) => {
      if (row.approval_status === 'pending') acc.pending++;
      if (row.approval_status === 'approved') acc.approved++;
      if (row.approval_status === 'rejected') acc.rejected++;
      return acc;
    },
    { pending: 0, approved: 0, rejected: 0 },
  );
}
