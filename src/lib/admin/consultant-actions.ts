// src/lib/admin/consultant-actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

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
