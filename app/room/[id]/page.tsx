// import { notFound, redirect } from 'next/navigation';
// import { createClient } from '@/lib/supabase/server';
// import { RoomHeader } from '@/components/room-header';
// import { RoomExperience } from '@/components/room-experience';

// export default async function RoomPage({ params }: { params: { id: string } }) {
//   const supabase = await createClient();
//   const {
//     data: { user }
//   } = await supabase.auth.getUser();

//   if (!user) redirect('/login');

//   const { data: membership } = await supabase
//     .from('room_members')
//     .select('id')
//     .eq('room_id', params.id)
//     .eq('user_id', user.id)
//     .maybeSingle();

//   if (!membership) {
//     redirect('/room/join');
//   }

//   const { data: room } = await supabase
//     .from('rooms')
//     .select('id,title,video_id')
//     .eq('id', params.id)
//     .single();

//   if (!room) notFound();

//     return (
//     <main className="mx-auto max-w-5xl p-6 space-y-6">
//       <h1 className="text-2xl font-semibold">{room.title}</h1>

//       {/* Video Player */}
//       <div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-800">
//         <iframe
//           className="w-full h-full"
//           src={`https://www.youtube.com/embed/${room.video_id}`}
//           allow="autoplay; encrypted-media"
//           allowFullScreen
//         />
//       </div>
//     </main>
//   );
// }

import { createClient } from '@/lib/supabase/server';

export default async function RoomPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const { data: room, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('id', params.id)
    .single();

  if (error || !room) {
    return <div className="p-6">Room not found</div>;
  }

  return (
   <main className="mx-auto max-w-6xl p-6 space-y-6">
  <div className="flex items-center justify-between">
    <h1 className="text-2xl font-semibold">{room.title}</h1>
    <span className="text-sm text-muted">Room ID: {room.id}</span>
  </div>

  <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-black">
    <iframe
      className="w-full h-full"
      src={`https://www.youtube.com/embed/${room.video_id}`}
      allow="autoplay; encrypted-media"
      allowFullScreen
    />
  </div>
</main>
  );
}