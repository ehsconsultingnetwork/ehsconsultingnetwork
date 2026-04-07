// src/lib/profile/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// Upsert the consultant_profiles row (creates on first save)
export async function upsertConsultantProfile(data: Record<string, unknown>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('consultant_profiles')
    .upsert({ id: user.id, ...data }, { onConflict: 'id' });
  if (error) throw error;

  revalidatePath('/dashboard/profile');
}

// Update profiles table fields (full_name, phone, company)
export async function upsertBaseProfile(data: { full_name?: string; phone?: string; company?: string }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('profiles')
    .update(data)
    .eq('id', user.id);
  if (error) throw error;

  revalidatePath('/dashboard/profile');
}

// Add a certification
export async function addCertification(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const name = formData.get('name') as string;
  if (!name) throw new Error('Certification name is required');

  const { error } = await supabase
    .from('consultant_certifications')
    .insert({
      consultant_id: user.id,
      name,
      issuing_authority: (formData.get('issuing_authority') as string) || null,
      issue_date: (formData.get('issue_date') as string) || null,
      expiry_date: (formData.get('expiry_date') as string) || null,
      file_url: (formData.get('file_url') as string) || null,
      file_name: (formData.get('file_name') as string) || null,
    });
  if (error) throw error;

  revalidatePath('/dashboard/profile');
  revalidatePath('/dashboard/profile/edit/certifications');
}

// Delete a certification
export async function deleteCertification(certId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('consultant_certifications')
    .delete()
    .eq('id', certId)
    .eq('consultant_id', user.id);
  if (error) throw error;

  revalidatePath('/dashboard/profile');
  revalidatePath('/dashboard/profile/edit/certifications');
}

// Upsert insurance record
export async function upsertInsurance(data: Record<string, unknown>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('consultant_insurance')
    .upsert({ consultant_id: user.id, ...data }, { onConflict: 'consultant_id' });
  if (error) throw error;

  revalidatePath('/dashboard/profile');
  revalidatePath('/dashboard/profile/edit/insurance');
}

// Submit profile for admin review
export async function submitForReview() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('consultant_profiles')
    .update({
      approval_status: 'pending',
      submitted_at: new Date().toISOString(),
      rejection_reason: null,
    })
    .eq('id', user.id);
  if (error) throw error;

  revalidatePath('/dashboard/profile');
}

// Resubmit after rejection
export async function resubmitForReview() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('consultant_profiles')
    .update({
      approval_status: 'pending',
      submitted_at: new Date().toISOString(),
      rejection_reason: null,
      rejected_at: null,
    })
    .eq('id', user.id)
    .eq('approval_status', 'rejected');
  if (error) throw error;

  revalidatePath('/dashboard/profile');
}

// Get a signed upload URL for Supabase Storage
export async function getUploadUrl(path: string, contentType: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Ensure the path is scoped to the user
  const safePath = `${user.id}/${path.replace(/^.*?\//, '')}`;

  const { data, error } = await supabase.storage
    .from('consultant-files')
    .createSignedUploadUrl(safePath);
  if (error) throw error;

  return { signedUrl: data.signedUrl, path: safePath };
}

// Get a signed download URL
export async function getDownloadUrl(path: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from('consultant-files')
    .createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}
