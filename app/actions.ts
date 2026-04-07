
'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';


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


   const videoId = extractVideoId(videoUrl);
   console.log({ videoUrl, videoId });

   if (!videoId) {
    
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
  const supabase = await createClient();

  const roomInput = formData.get('room') as string;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const roomId = roomInput.includes('/room/')
    ? roomInput.split('/room/')[1]
    : roomInput;

  const { error } = await supabase.from('room_members').insert({
    room_id: roomId,
    user_id: user.id,
  });

  if (error) {
    console.error('Join room error:', error.message);
    return; 
  }

  redirect(`/room/${roomId}`);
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