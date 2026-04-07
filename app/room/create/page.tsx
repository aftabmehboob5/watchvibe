import { createRoom } from '@/app/actions';

export default function CreateRoomPage() {
  return (
    <section className="mx-auto max-w-xl rounded-xl border border-slate-800 bg-card p-6">
      <h1 className="mb-5 text-2xl font-semibold">Create room</h1>
      <form action={createRoom} className="space-y-3">
        <input name="title" required placeholder="Room title" />
        <input name="videoUrl" required placeholder="YouTube URL" />
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" name="is_private" className="h-4 w-4" />
          Private room
        </label>
        <button className="w-full rounded-md bg-accent px-4 py-2 font-medium hover:bg-blue-500">Create room</button>
      </form>
    </section>
  );
}
