import { AuthForm } from '@/components/auth-form';
import Link from 'next/link';

export default function LoginPage({
  searchParams,
}: {
  searchParams: { message?: string };
}) {
  return (
    <section className="mx-auto max-w-md space-y-6 rounded-xl border border-slate-800 bg-card p-6">
      <h1 className="text-2xl font-semibold">Log in to WatchVibe</h1>

      {searchParams?.message && (
        <div className="rounded-md bg-green-500/10 border border-green-500/20 px-3 py-2 text-sm text-green-400">
          {searchParams.message}
        </div>
      )}

      <AuthForm mode="login" />

      <p className="text-sm text-muted">
        No account?{' '}
        <Link className="text-accent hover:underline" href="/signup">
          Create one
        </Link>
      </p>
    </section>
  );
}