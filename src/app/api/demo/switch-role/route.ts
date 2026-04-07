import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const DEMO_CREDS = {
  client: { email: 'client@ehscn-demo.com', password: 'EhsCnDemo2026!' },
  consultant: { email: 'consultant@ehscn-demo.com', password: 'EhsCnDemo2026!' },
} as const;

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const target = formData.get('target') as 'client' | 'consultant';
  const redirectTo = formData.get('redirectTo') as string;

  if (!target || !redirectTo || !DEMO_CREDS[target]) {
    return NextResponse.json({ error: 'Invalid params' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(DEMO_CREDS[target]);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.redirect(new URL(redirectTo, req.url), { status: 303 });
}
