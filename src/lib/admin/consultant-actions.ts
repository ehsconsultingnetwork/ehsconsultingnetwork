// src/lib/admin/consultant-actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';
import { sendOnboardingApprovedEmail } from '@/lib/email/send';
import { sendDocumentsApprovedSms } from '@/lib/sms/send';

export async function approveConsultant(consultantId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.user_metadata?.role !== 'admin') throw new Error('Unauthorized');

  const { error } = await supabase
    .from('consultant_profiles')
    .update({
      approval_status: 'approved',
      approved_at: new Date().toISOString(),
      rejection_reason: null,
      rejected_at: null,
    })
    .eq('id', consultantId);
  if (error) throw error;

  // Fire approval notifications — wrapped so a failure never rolls back the approval
  try {
    const adminSupabase = createAdminClient();

    // Fetch email via auth admin API (requires service role key)
    const { data: authData } = await adminSupabase.auth.admin.getUserById(consultantId);
    const email = authData?.user?.email;

    // Fetch name and phone from profiles table
    const { data: profile } = await adminSupabase
      .from('profiles')
      .select('full_name, phone')
      .eq('id', consultantId)
      .single();

    const fullName = profile?.full_name ?? '';
    const firstName = fullName.split(' ')[0] || fullName;
    const phone = profile?.phone ?? null;

    if (email) {
      await sendOnboardingApprovedEmail({ email, name: firstName });
    }
    if (phone) {
      await sendDocumentsApprovedSms(phone, firstName);
    }
  } catch (notifyErr) {
    console.error('[approveConsultant] notification failed (approval still succeeded):', notifyErr);
  }

  revalidatePath('/dashboard/admin/consultants');
  revalidatePath(`/dashboard/admin/consultants/${consultantId}`);
}

export async function rejectConsultant(consultantId: string, reason: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.user_metadata?.role !== 'admin') throw new Error('Unauthorized');

  if (!reason?.trim()) throw new Error('Rejection reason is required');

  const { error } = await supabase
    .from('consultant_profiles')
    .update({
      approval_status: 'rejected',
      rejection_reason: reason.trim(),
      rejected_at: new Date().toISOString(),
      approved_at: null,
    })
    .eq('id', consultantId);
  if (error) throw error;

  revalidatePath('/dashboard/admin/consultants');
  revalidatePath(`/dashboard/admin/consultants/${consultantId}`);
}

export async function saveAdminNotes(consultantId: string, notes: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.user_metadata?.role !== 'admin') throw new Error('Unauthorized');

  const { error } = await supabase
    .from('consultant_profiles')
    .update({ admin_notes: notes })
    .eq('id', consultantId);
  if (error) throw error;

  revalidatePath(`/dashboard/admin/consultants/${consultantId}`);
}
