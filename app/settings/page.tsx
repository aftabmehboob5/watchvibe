import { createClient } from '@/lib/supabase/server';

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  return (
    <section className="mx-auto max-w-xl rounded-xl border border-slate-800 bg-card p-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <p className="mt-4 text-sm text-muted">Logged in as {user?.email}</p>
      <p className="mt-2 text-sm text-muted">Profile editing can be expanded in the next iteration.</p>
    </section>
  );
}
