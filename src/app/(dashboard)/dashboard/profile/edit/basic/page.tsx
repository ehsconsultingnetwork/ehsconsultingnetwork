import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getConsultantProfile } from '@/lib/profile/queries';
import { upsertBaseProfile, upsertConsultantProfile } from '@/lib/profile/actions';

export const metadata = { title: 'Edit Basic Info — EHSCN' };

export default async function EditBasicPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  if (user.user_metadata?.role !== 'consultant') redirect('/dashboard');

  const { data: base } = await supabase.from('profiles').select('full_name, phone, company').eq('id', user.id).single();
  const profile = await getConsultantProfile(user.id);

  async function save(formData: FormData) {
    'use server';
    await upsertBaseProfile({
      full_name: formData.get('full_name') as string,
      phone: (formData.get('phone') as string) || undefined,
      company: (formData.get('company') as string) || undefined,
    });
    await upsertConsultantProfile({
      bio: (formData.get('bio') as string) || null,
    });
    redirect('/dashboard/profile');
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <Link href="/dashboard/profile" className="text-sm text-text-muted hover:text-aqua transition-colors">← Back to Profile</Link>
      <h1 className="font-display text-2xl font-bold mt-4 mb-8">Basic Info</h1>

      <form action={save} className="space-y-5">
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">Full Name *</label>
          <input name="full_name" required defaultValue={base?.full_name ?? ''} className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua" />
        </div>
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">Company / Firm</label>
          <input name="company" defaultValue={base?.company ?? ''} className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua" />
        </div>
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">Phone</label>
          <input name="phone" type="tel" defaultValue={base?.phone ?? ''} className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua" />
        </div>
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">Bio <span className="normal-case font-normal">(max 1000 chars)</span></label>
          <textarea name="bio" rows={5} maxLength={1000} defaultValue={profile?.bio ?? ''} placeholder="Describe your EHS background and what makes you the right fit for clients..." className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua resize-y" />
        </div>
        <button type="submit" className="w-full py-3 bg-aqua text-white font-display font-semibold text-sm rounded-[var(--radius-default)] hover:bg-aqua-bright transition-colors">
          Save Changes
        </button>
      </form>
    </div>
  );
}
