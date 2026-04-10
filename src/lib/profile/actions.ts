// src/lib/profile/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import type { OnboardingFields } from '@/lib/profile/types';
import {
  sendOnboardingStep1CompleteEmail,
  sendOnboardingStep2CompleteEmail,
  sendOnboardingDocumentsReceivedEmail,
} from '@/lib/email/send';
import { sendOnboardingNudgeSms } from '@/lib/sms/send';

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

  // Scope to user — strip path traversal attempts but preserve subfolder structure
  const sanitized = path.replace(/\.\.\//g, '').replace(/^\/+/, '');
  const safePath = `${user.id}/${sanitized}`;

  const { data, error } = await supabase.storage
    .from('consultant-files')
    .createSignedUploadUrl(safePath);
  if (error) throw error;

  return { signedUrl: data.signedUrl, path: safePath };
}

// Static set of fields that belong to the base profiles table
const BASE_KEYS = new Set(['full_name', 'phone', 'company']);

// Get a signed download URL
export async function getDownloadUrl(path: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from('consultant-files')
    .createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}

export async function saveOnboardingStep(
  step: 1 | 2 | 3,
  fields: Partial<OnboardingFields>
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, phone')
    .eq('id', user.id)
    .single();

  const name = (fields.full_name ?? profile?.full_name ?? 'there').split(' ')[0];
  const email = user.email ?? '';
  const phone = fields.phone ?? profile?.phone ?? null;

  // Split base fields from consultant_profiles fields
  const baseFields: Record<string, unknown> = {};
  const consultantFields: Record<string, unknown> = {};
  const certNames: string[] = fields.certification_names ?? [];

  for (const [k, v] of Object.entries(fields)) {
    if (k === 'certification_names') continue;
    if (BASE_KEYS.has(k)) {
      baseFields[k] = v;
    } else {
      consultantFields[k] = v;
    }
  }

  if (Object.keys(baseFields).length > 0) {
    const { error } = await supabase.from('profiles').update(baseFields).eq('id', user.id);
    if (error) throw error;
  }

  if (Object.keys(consultantFields).length > 0) {
    const { error } = await supabase
      .from('consultant_profiles')
      .upsert({ id: user.id, ...consultantFields }, { onConflict: 'id' });
    if (error) throw error;
  }

  // Upsert certifications by name (basic — no dates yet)
  if (certNames.length > 0) {
    const rows = certNames.map((certName) => ({ consultant_id: user.id, name: certName }));
    const { error: certError } = await supabase
      .from('consultant_certifications')
      .upsert(rows, { onConflict: 'consultant_id,name' });
    if (certError) console.warn('[saveOnboardingStep] cert upsert warning:', certError.message);
  }

  // Fire email + SMS after response is sent (non-blocking)
  after(async () => {
    if (step === 1) {
      const city = (fields.service_locations?.[0] ?? '').split(',')[0] ?? '';
      const state = (fields.service_locations?.[0] ?? '').split(',')[1]?.trim() ?? '';
      await sendOnboardingStep1CompleteEmail({ email, name, city, state });
      if (phone) await sendOnboardingNudgeSms(phone, name, 2);
    } else if (step === 2) {
      await sendOnboardingStep2CompleteEmail({ email, name });
      if (phone) await sendOnboardingNudgeSms(phone, name, 3);
    } else if (step === 3) {
      await sendOnboardingDocumentsReceivedEmail({ email, name });
    }
  });

  revalidatePath('/onboarding');
  revalidatePath('/dashboard/profile');
}
