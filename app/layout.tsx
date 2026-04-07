import './globals.css';
import Link from 'next/link';
import { ReactNode } from 'react';

export const metadata = {
  title: 'WatchVibe',
  description: 'Watch YouTube videos together in sync.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-background text-white">
        <header className="border-b border-slate-800 bg-bg/80 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              WatchVibe
            </Link>
            <div className="flex items-center gap-3 text-sm text-muted">
              <Link href="/dashboard" className="hover:text-white">
                Dashboard
              </Link>
              <Link href="/settings" className="hover:text-white">
                Settings
              </Link>
            </div>
          </nav>
        </header>

        {/* ✅ FIX: remove container restriction */}
        <div className="min-h-[calc(100vh-60px)]">
          {children}
        </div>
      </body>
    </html>
  );
}