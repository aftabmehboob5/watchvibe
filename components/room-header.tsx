import Link from 'next/link';

export function RoomHeader({ title, roomId }: { title: string; roomId: string }) {
  return (
    <div className="mb-4 flex items-center justify-between rounded-lg border border-slate-800 bg-card px-4 py-3">
      <div>
        <h1 className="text-lg font-semibold">{title}</h1>
        <p className="text-xs text-muted">Room ID: {roomId}</p>
      </div>
      <Link href="/dashboard" className="text-sm text-accent hover:underline">
        Back to dashboard
      </Link>
    </div>
  );
}
