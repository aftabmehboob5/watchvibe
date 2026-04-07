'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { RealtimeChannel } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import { ChatPanel } from '@/components/chat-panel';
import { VideoPlayer, PlayerEvent } from '@/components/video-player';

export function RoomExperience({ roomId, videoId }: { roomId: string; videoId: string }) {
  const supabase = useMemo(() => createClient(), []);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const latestSentAtRef = useRef(0);
  const [incomingEvent, setIncomingEvent] = useState<PlayerEvent | null>(null);

  useEffect(() => {

    const loadLatestEvent = async () => {
      const { data } = await supabase
        .from('events')
        .select('payload')
        .eq('room_id', roomId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!data?.payload) return;
      const event = data.payload as PlayerEvent;
      latestSentAtRef.current = event.sentAt;
      setIncomingEvent(event);
    };
    void loadLatestEvent();

    const channel = supabase.channel(`room:${roomId}`, {
      config: { broadcast: { self: false } }
    });

    channel.on('broadcast', { event: 'sync' }, ({ payload }) => {
      const event = payload as PlayerEvent;
      if (event.sentAt < latestSentAtRef.current) return;
      latestSentAtRef.current = event.sentAt;
      setIncomingEvent(event);
    });

    channel.subscribe();
    channelRef.current = channel;

    return () => {
      void supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [roomId, supabase]);

  const broadcastEvent = async (event: PlayerEvent) => {
    latestSentAtRef.current = event.sentAt;
    await supabase.from('events').insert({ room_id: roomId, type: event.type, payload: event });
    await channelRef.current?.send({ type: 'broadcast', event: 'sync', payload: event });
  };

  const onTimestampClick = (time: number) => {
    const event: PlayerEvent = { type: 'seek', time, sentAt: Date.now() };
    setIncomingEvent(event);
    void broadcastEvent(event);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <VideoPlayer videoId={videoId} onLocalEvent={(event) => void broadcastEvent(event)} incomingEvent={incomingEvent} />
      <ChatPanel roomId={roomId} onTimestampClick={onTimestampClick} />
    </div>
  );
}
