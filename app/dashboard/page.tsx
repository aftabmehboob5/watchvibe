import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { signOut } from '@/app/actions';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data: recentRooms } = await supabase
    .from('room_members')
    .select('room_id, rooms(id,title,video_id,created_at)')
    .eq('user_id', user?.id)
    .order('joined_at', { ascending: false })
    .limit(8);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Dashboard</h1>
        <form action={signOut}>
          <button className="rounded-md border border-slate-700 px-3 py-2 text-sm">Sign out</button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/room/create" className="rounded-xl border border-slate-800 bg-card p-6 hover:border-slate-600">
          <h2 className="text-xl font-semibold">Create Room</h2>
          <p className="mt-2 text-sm text-muted">Start a synced watch party with your YouTube video.</p>
        </Link>
        <Link href="/room/join" className="rounded-xl border border-slate-800 bg-card p-6 hover:border-slate-600">
          <h2 className="text-xl font-semibold">Join Room</h2>
          <p className="mt-2 text-sm text-muted">Paste a room ID or link to join instantly.</p>
        </Link>
      </div>

      <section className="rounded-xl border border-slate-800 bg-card p-6">
        <h3 className="mb-3 text-lg font-semibold">Recent Rooms</h3>
        <ul className="space-y-2 text-sm">
          {recentRooms?.length ? (
            recentRooms.map((entry) => {
              const room = Array.isArray(entry.rooms) ? entry.rooms[0] : entry.rooms;
              if (!room) return null;
              return (
                <li key={entry.room_id}>
                  <Link className="flex items-center justify-between rounded-md border border-slate-700 px-3 py-2 hover:border-slate-500" href={`/room/${room.id}`}>
                    <span>{room.title}</span>
                    <span className="text-muted">{room.video_id}</span>
                  </Link>
                </li>
              );
            })
          ) : (
            <li className="text-muted">No rooms yet.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
