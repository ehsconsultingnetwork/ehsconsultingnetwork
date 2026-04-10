import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sendOnboardingWelcomeEmail } from '@/lib/email/send';
import { sendOnboardingWelcomeSms } from '@/lib/sms/send';

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  const { name, role } = await req.json();

  // Only fire consultant-specific welcome messages for consultants
  if (role !== 'consultant') return NextResponse.json({ ok: true });

  const firstName = (name ?? 'there').split(' ')[0];
  const email = user.email ?? '';
  const phone = user.user_metadata?.phone ?? null;

  await sendOnboardingWelcomeEmail({ email, name: firstName });
  if (phone) await sendOnboardingWelcomeSms(phone, firstName);

  return NextResponse.json({ ok: true });
}
