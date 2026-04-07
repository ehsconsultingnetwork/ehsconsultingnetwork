import { createClient } from '@/lib/supabase/server';
import type { Job, JobFilters, JobCounts, JobStatus } from './types';

export async function getClientJobs(clientId: string, status?: JobStatus): Promise<Job[]> {
  const supabase = await createClient();
  let query = supabase
    .from('jobs')
    .select('*')
    .eq('client_id', clientId)
    .neq('status', 'deleted')
    .order('created_at', { ascending: false });

  if (status) query = query.eq('status', status);

  const { data, error } = await query;
  if (error) {
    console.error('getClientJobs error:', error);
    return [];
  }
  return data as Job[];
}

export async function getClientJobCounts(clientId: string): Promise<JobCounts> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('jobs')
    .select('status')
    .eq('client_id', clientId)
    .neq('status', 'deleted');

  if (error || !data) {
    return { all: 0, pending: 0, approved: 0, in_progress: 0, completed: 0, closed: 0, rejected: 0 };
  }

  const counts: JobCounts = {
    all: data.length,
    pending: 0,
    approved: 0,
    in_progress: 0,
    completed: 0,
    closed: 0,
    rejected: 0,
  };

  for (const row of data) {
    const status = row.status as JobStatus;
    if (status in counts && status !== 'deleted') {
      (counts as any)[status]++;
    }
  }
  return counts;
}

export async function getAvailableJobs(
  filters?: JobFilters,
  excludeConsultantId?: string,
): Promise<Job[]> {
  const supabase = await createClient();

  // Fetch job IDs the consultant already bid on so we can exclude them
  let excludedJobIds: string[] = [];
  if (excludeConsultantId) {
    const { data: bids } = await supabase
      .from('bids')
      .select('job_id')
      .eq('consultant_id', excludeConsultantId);
    excludedJobIds = (bids ?? []).map((b) => b.job_id);
  }

  let query = supabase
    .from('jobs')
    .select('*')
    .eq('status', 'approved')
    .eq('visibility', 'global')
    .order('created_at', { ascending: false });

  if (excludedJobIds.length > 0) {
    query = query.not('id', 'in', `(${excludedJobIds.join(',')})`);
  }

  if (filters?.scope) query = query.eq('scope', filters.scope);
  if (filters?.state) query = query.eq('location_state', filters.state);
  if (filters?.search) {
    query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
  }

  const { data, error } = await query;
  if (error) {
    console.error('getAvailableJobs error:', error);
    return [];
  }
  return data as Job[];
}

export async function getJob(id: string): Promise<Job | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getJob error:', error);
    return null;
  }
  return data as Job | null;
}

export async function getAllJobsForAdmin(status?: JobStatus): Promise<Job[]> {
  const supabase = await createClient();
  let query = supabase
    .from('jobs')
    .select('*')
    .neq('status', 'deleted')
    .order('created_at', { ascending: false });

  if (status) query = query.eq('status', status);

  const { data, error } = await query;
  if (error) {
    console.error('getAllJobsForAdmin error:', error);
    return [];
  }
  return data as Job[];
}

export async function getAdminJobCounts(): Promise<JobCounts> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('jobs')
    .select('status')
    .neq('status', 'deleted');

  if (error || !data) {
    return { all: 0, pending: 0, approved: 0, in_progress: 0, completed: 0, closed: 0, rejected: 0 };
  }

  const counts: JobCounts = {
    all: data.length,
    pending: 0,
    approved: 0,
    in_progress: 0,
    completed: 0,
    closed: 0,
    rejected: 0,
  };

  for (const row of data) {
    const status = row.status as JobStatus;
    if (status in counts && status !== 'deleted') {
      (counts as any)[status]++;
    }
  }
  return counts;
}
