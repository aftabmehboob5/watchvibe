
'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { extractYouTubeVideoId } from '@/lib/utils';

function extractVideoId(url: string) {
  try {
    const parsed = new URL(url);

    // Case 1: normal youtube link
    if (parsed.hostname.includes('youtube.com')) {
      return parsed.searchParams.get('v');
    }

    // Case 2: short link (youtu.be)
    if (parsed.hostname.includes('youtu.be')) {
      return parsed.pathname.slice(1);
    }

    return null;
  } catch {
    return null;
  }
}

// export async function signUp(formData: FormData) {
//   const email = String(formData.get('email'));
//   const password = String(formData.get('password'));
//   const name = String(formData.get('name'));
//   const supabase = await createClient();

//   const { error } = await supabase.auth.signUp({
//     email,
//     password,
//     options: {
//       data: { name }
//     }
//   });

//   if (error) {
//     return { error: error.message };
//   }

//   return { success: 'Account created. Check your email if confirmation is enabled.' };
// }

// export async function signIn(formData: FormData) {
//   const email = String(formData.get('email'));
//   const password = String(formData.get('password'));
//   const supabase = await createClient();
//   const { error } = await supabase.auth.signInWithPassword({ email, password });

//   if (error) {
//     return { error: error.message };
//   }

//   redirect('/dashboard');
// }


export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}

export async function createRoom(formData: FormData) {
  const supabase = await createClient();

  const title = formData.get('title') as string;
  const videoUrl = formData.get('videoUrl') as string;
  const isPrivate = formData.get('isPrivate') === 'on';
console.log({ title, videoUrl });

   const videoId = extractVideoId(videoUrl);
   console.log({ videoUrl, videoId });

   if (!videoId) {
  console.error('Invalid YouTube URL');
  return;
}
  // get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // insert room
  const { data, error } = await supabase
    .from('rooms')
    .insert({
      title,
      video_url: videoUrl,
      video_id: videoId,
      is_private: isPrivate,
      host_id: user.id,
    })
    .select()
    .single();

  if (error) {
    console.error('Room creation error:', error.message);
    return;
  }

  // redirect to room
  redirect(`/room/${data.id}`);
}

export async function joinRoom(formData: FormData) {
  const input = String(formData.get('room'));
  const roomId = input.split('/').pop() || input;

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized.' };

  const { data: room, error: roomError } = await supabase
    .from('rooms')
    .select('id,is_private')
    .eq('id', roomId)
    .single();

  if (roomError || !room) return { error: 'Room not found.' };

  const { error: memberError } = await supabase
    .from('room_members')
    .upsert({ room_id: room.id, user_id: user.id, role: 'member' }, { onConflict: 'room_id,user_id' });

  if (memberError) return { error: memberError.message };

  redirect(`/room/${room.id}`);
}



export async function signUp(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const name = formData.get('name') as string;

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
    },
  });

  if (error) {
    console.error('Signup error:', error.message);
    return;
  }

  redirect('/login?message=Account created successfully');
}

export async function signIn(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error('Login error:', error.message);
    return;
  }

  redirect('/dashboard');
}