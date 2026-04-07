import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getConsultantProfile } from '@/lib/profile/queries';
import { upsertConsultantProfile } from '@/lib/profile/actions';
import { ExpertiseCheckboxes } from '@/components/profile/expertise-checkboxes';
import { IndustriesMultiSelect } from '@/components/profile/industries-multi-select';
import { EXPERTISE_FLAGS } from '@/lib/profile/types';

export const metadata = { title: 'Edit Expertise — EHSCN' };

export default async function EditExpertisePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  if (user.user_metadata?.role !== 'consultant') redirect('/dashboard');

  const profile = await getConsultantProfile(user.id);

  async function save(formData: FormData) {
    'use server';
    const expertiseData: Record<string, boolean> = {};
    for (const flag of EXPERTISE_FLAGS) {
      expertiseData[flag.key] = formData.get(flag.key) === 'on';
    }
    const other = (formData.get('expertise_other') as string)
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);
    const industries = formData.getAll('industries_served') as string[];
    await upsertConsultantProfile({
      ...expertiseData,
      expertise_other: other,
      industries_served: industries,
    });
    redirect('/dashboard/profile');
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <Link href="/dashboard/profile" className="text-sm text-text-muted hover:text-aqua transition-colors">← Back to Profile</Link>
      <h1 className="font-display text-2xl font-bold mt-4 mb-8">Expertise & Industries</h1>

      <form action={save} className="space-y-8">
        <div>
          <h2 className="font-display text-base font-semibold text-text-primary mb-4">EHS Expertise Areas</h2>
          <ExpertiseCheckboxes profile={profile ?? {}} />
        </div>

        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">Other Expertise <span className="normal-case font-normal">(comma-separated)</span></label>
          <input name="expertise_other" defaultValue={profile?.expertise_other?.join(', ') ?? ''} placeholder="e.g. Chemical Safety, Laboratory Safety" className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua" />
        </div>

        <div>
          <h2 className="font-display text-base font-semibold text-text-primary mb-4">Industries Served</h2>
          <IndustriesMultiSelect selected={profile?.industries_served ?? []} />
        </div>

        <button type="submit" className="w-full py-3 bg-aqua text-white font-display font-semibold text-sm rounded-[var(--radius-default)] hover:bg-aqua-bright transition-colors">
          Save Changes
        </button>
      </form>
    </div>
  );
}
