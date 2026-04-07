import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getConsultantProfile } from '@/lib/profile/queries';
import { upsertConsultantProfile } from '@/lib/profile/actions';
import { EDUCATION_OPTIONS } from '@/lib/profile/types';

export const metadata = { title: 'Edit Professional Info — EHSCN' };

export default async function EditProfessionalPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  if (user.user_metadata?.role !== 'consultant') redirect('/dashboard');

  const profile = await getConsultantProfile(user.id);

  async function save(formData: FormData) {
    'use server';
    const years = formData.get('years_of_experience') as string;
    const langs = (formData.get('languages') as string)
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean);
    await upsertConsultantProfile({
      years_of_experience: years ? parseInt(years, 10) : null,
      education: (formData.get('education') as string) || null,
      languages: langs,
    });
    redirect('/dashboard/profile');
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <Link href="/dashboard/profile" className="text-sm text-text-muted hover:text-aqua transition-colors">← Back to Profile</Link>
      <h1 className="font-display text-2xl font-bold mt-4 mb-8">Professional</h1>

      <form action={save} className="space-y-5">
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">Years of Experience</label>
          <input name="years_of_experience" type="number" min="0" max="60" defaultValue={profile?.years_of_experience ?? ''} className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua" />
        </div>
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">Education Level</label>
          <select name="education" defaultValue={profile?.education ?? ''} className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua">
            <option value="">Select…</option>
            {EDUCATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">Languages Spoken <span className="normal-case font-normal">(comma-separated)</span></label>
          <input name="languages" defaultValue={profile?.languages?.join(', ') ?? ''} placeholder="English, Spanish, French" className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua" />
        </div>
        <button type="submit" className="w-full py-3 bg-aqua text-white font-display font-semibold text-sm rounded-[var(--radius-default)] hover:bg-aqua-bright transition-colors">
          Save Changes
        </button>
      </form>
    </div>
  );
}
