import { joinRoom } from '@/app/actions';

export default function JoinRoomPage() {
  return (
    <section className="mx-auto max-w-xl rounded-xl border border-slate-800 bg-card p-6">
      <h1 className="mb-5 text-2xl font-semibold">Join room</h1>
      <form action={joinRoom} className="space-y-3">
        <input name="room" required placeholder="Room ID or URL" />
        <button className="w-full rounded-md bg-accent px-4 py-2 font-medium hover:bg-blue-500">Join room</button>
      </form>
    </section>
  );
}
