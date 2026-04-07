'use client';

import { useFormStatus } from 'react-dom';
import { signIn, signUp } from '@/app/actions';

type AuthFormProps = {
  mode: 'login' | 'signup';
};

function SubmitButton({ mode }: { mode: 'login' | 'signup' }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-md bg-accent px-4 py-2 font-medium transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending
        ? 'Please wait...'
        : mode === 'login'
        ? 'Log In'
        : 'Create Account'}
    </button>
  );
}

export function AuthForm({ mode }: AuthFormProps) {
  const isSignup = mode === 'signup';

  return (
   <form action={mode === 'login' ? signIn : signUp} className="space-y-4">
      {isSignup && (
        <div className="space-y-1">
          <label className="text-sm text-muted">Name</label>
          <input
            required
            name="name"
            placeholder="Your name"
            className="w-full rounded-md border border-slate-700 bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
      )}

      <div className="space-y-1">
        <label className="text-sm text-muted">Email</label>
        <input
          required
          name="email"
          type="email"
          placeholder="you@example.com"
          className="w-full rounded-md border border-slate-700 bg-background px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm text-muted">Password</label>
        <input
          required
          name="password"
          type="password"
          minLength={8}
          placeholder="Minimum 8 characters"
          className="w-full rounded-md border border-slate-700 bg-background px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>

      <SubmitButton mode={mode} />
    </form>
  );
}