import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getConsultantProfile } from '@/lib/profile/queries';
import { upsertConsultantProfile } from '@/lib/profile/actions';

export const metadata = { title: 'Service Area — EHSCN' };

export default async function EditServiceAreaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  if (user.user_metadata?.role !== 'consultant') redirect('/dashboard');

  const profile = await getConsultantProfile(user.id);

  async function save(formData: FormData) {
    'use server';
    const locations = (formData.get('service_locations') as string)
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean);
    const travel = formData.get('willing_to_travel') === 'on';
    const distance = formData.get('travel_distance_miles') as string;
    await upsertConsultantProfile({
      service_locations: locations,
      willing_to_travel: travel,
      travel_distance_miles: travel && distance ? parseInt(distance, 10) : null,
    });
    redirect('/dashboard/profile');
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <Link href="/dashboard/profile" className="text-sm text-text-muted hover:text-aqua transition-colors">← Back to Profile</Link>
      <h1 className="font-display text-2xl font-bold mt-4 mb-8">Service Area</h1>

      <form action={save} className="space-y-5">
        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">
            Locations Served <span className="normal-case font-normal">(comma-separated cities, states, or regions)</span>
          </label>
          <textarea
            name="service_locations"
            rows={3}
            defaultValue={profile?.service_locations?.join(', ') ?? ''}
            placeholder="Dallas TX, Houston TX, Austin TX, Remote"
            className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua resize-y"
          />
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            name="willing_to_travel"
            defaultChecked={profile?.willing_to_travel ?? false}
            className="w-4 h-4 accent-aqua"
          />
          <span className="font-display text-sm font-medium text-text-primary">Willing to travel</span>
        </label>

        <div>
          <label className="block font-display text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">Max Travel Distance (miles)</label>
          <input
            name="travel_distance_miles"
            type="number"
            min="0"
            defaultValue={profile?.travel_distance_miles ?? ''}
            placeholder="e.g. 200"
            className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-aqua"
          />
        </div>

        <button type="submit" className="w-full py-3 bg-aqua text-white font-display font-semibold text-sm rounded-[var(--radius-default)] hover:bg-aqua-bright transition-colors">
          Save Changes
        </button>
      </form>
    </div>
  );
}
