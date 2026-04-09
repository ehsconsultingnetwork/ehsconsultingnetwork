"use server";

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { JobScope, BudgetType } from '@/lib/jobs/types';

export type JobFormState = {
  success: boolean;
  error?: string;
  jobId?: string;
};

export async function createJob(
  _prev: JobFormState,
  formData: FormData
): Promise<JobFormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated' };

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const scope = formData.get('scope') as JobScope;
  const scope_other = (formData.get('scope_other') as string) || null;
  const location_city = formData.get('location_city') as string;
  const location_state = formData.get('location_state') as string;
  const start_date = (formData.get('start_date') as string) || null;
  const proposal_deadline = (formData.get('proposal_deadline') as string) || null;
  const estimated_duration = (formData.get('estimated_duration') as string) || null;
  const budget_type = (formData.get('budget_type') as BudgetType) || null;
  const budget_min_raw = formData.get('budget_min') as string;
  const budget_max_raw = formData.get('budget_max') as string;
  const budget_min = budget_min_raw ? parseFloat(budget_min_raw) : null;
  const budget_max = budget_max_raw ? parseFloat(budget_max_raw) : null;
  const insurance_requirements = formData.getAll('insurance_requirements') as string[];
  const payment_terms = (formData.get('payment_terms') as string) || null;
  const contractor_exclusions = (formData.get('contractor_exclusions') as string) || null;
  const budget_commitment = (formData.get('budget_commitment') as string) || null;

  if (!title || !description || !scope || !location_city || !location_state) {
    return { success: false, error: 'Please fill in all required fields.' };
  }

  // Demo client jobs skip the approval queue so the demo flow works end-to-end.
  // Production jobs always start as 'pending' and require admin review.
  const DEMO_CLIENT_EMAIL = 'client@ehscn-demo.com';
  const isDemoClient = user.email === DEMO_CLIENT_EMAIL;

  const { data, error } = await supabase
    .from('jobs')
    .insert({
      client_id: user.id,
      title,
      description,
      scope,
      scope_other,
      location_city,
      location_state,
      start_date,
      proposal_deadline,
      estimated_duration,
      budget_type,
      budget_min,
      budget_max,
      insurance_requirements,
      payment_terms,
      contractor_exclusions,
      budget_commitment,
      status: isDemoClient ? 'approved' : 'pending',
      visibility: 'global',
    })
    .select('id')
    .single();

  if (error) {
    console.error('createJob error:', error);
    return { success: false, error: 'Failed to create job. Please try again.' };
  }

  revalidatePath('/dashboard/jobs');
  revalidatePath('/dashboard');
  return { success: true, jobId: data.id };
}

export async function closeJob(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('jobs')
    .update({ status: 'closed' })
    .eq('id', id);
  if (error) throw error;
  revalidatePath('/dashboard/jobs');
  revalidatePath(`/dashboard/jobs/${id}`);
}

export async function completeJob(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("jobs")
    .update({ status: "completed" })
    .eq("id", id)
    .eq("status", "in_progress");
  if (error) throw error;
  revalidatePath("/dashboard/jobs");
  revalidatePath(`/dashboard/jobs/${id}`);
  revalidatePath("/dashboard/bids");
  revalidatePath("/dashboard");
}

export async function deleteJob(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('jobs')
    .update({ status: 'deleted' })
    .eq('id', id);
  if (error) throw error;
  revalidatePath('/dashboard/jobs');
  redirect('/dashboard/jobs');
}

export async function approveJob(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('jobs')
    .update({ status: 'approved', rejection_reason: null })
    .eq('id', id);
  if (error) throw error;
  revalidatePath('/dashboard/admin/jobs');
  revalidatePath(`/dashboard/jobs/${id}`);
  revalidatePath('/dashboard/discover');
}

export async function rejectJob(id: string, reason: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('jobs')
    .update({ status: 'rejected', rejection_reason: reason })
    .eq('id', id);
  if (error) throw error;
  revalidatePath('/dashboard/admin/jobs');
  revalidatePath(`/dashboard/jobs/${id}`);
}
