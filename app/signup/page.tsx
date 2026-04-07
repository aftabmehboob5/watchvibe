import Link from 'next/link';
import { AuthForm } from '@/components/auth-form';

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-card p-6 shadow-lg">
        <h1 className="mb-6 text-2xl font-semibold text-center">
          Create your WatchVibe account
        </h1>

        <AuthForm mode="signup" />

        <p className="mt-6 text-center text-sm text-muted">
          Already registered?{' '}
          <Link
            href="/login"
            className="text-accent hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}