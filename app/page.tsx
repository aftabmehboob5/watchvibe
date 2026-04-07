import Link from 'next/link';

export default function LandingPage() {
  return (
    <section className="grid gap-6 py-20 text-center">
      <h1 className="text-5xl font-bold tracking-tight">Watch together. Feel the same vibe.</h1>
      <p className="mx-auto max-w-2xl text-lg text-muted">
        WatchVibe keeps YouTube playback synchronized for every room member with realtime chat and timestamped comments.
      </p>
      <div className="flex justify-center gap-3">
        <Link href="/signup" className="rounded-md bg-accent px-5 py-3 font-medium hover:bg-blue-500">
          Start Free
        </Link>
        <Link href="/login" className="rounded-md border border-slate-700 px-5 py-3 font-medium hover:border-slate-500">
          Log In
        </Link>
      </div>
    </section>
  );
}
