'use server';

import { createAdminClient } from '@/lib/supabase/admin';

export async function autoApproveJobForDemo(jobId: string) {
  const admin = createAdminClient();
  const { error } = await admin
    .from('jobs')
    .update({ status: 'approved' })
    .eq('id', jobId)
    .eq('status', 'pending');
  if (error) throw new Error(`Auto-approve failed: ${error.message}`);
}
