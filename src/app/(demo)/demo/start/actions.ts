'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { redirect } from 'next/navigation';

export async function startDemo() {
  // 1. Reset demo data using service role
  const admin = createAdminClient();
  const { data: { users } } = await admin.auth.admin.listUsers({ perPage: 1000 });

  const demoClient = users.find((u) => u.email === 'client@ehscn-demo.com');
  const demoConsultant = users.find((u) => u.email === 'consultant@ehscn-demo.com');

  if (demoClient) {
    await admin.from('jobs').delete().eq('client_id', demoClient.id);
  }
  if (demoConsultant) {
    await admin.from('bids').delete().eq('consultant_id', demoConsultant.id);
  }

  // 2. Sign in as demo client
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: 'client@ehscn-demo.com',
    password: 'EhsCnDemo2026!',
  });
  if (error) throw new Error(`Demo login failed: ${error.message}`);

  // 3. Go to step 2
  redirect('/demo/step/2');
}
