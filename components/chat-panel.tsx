'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { MessageItem } from '@/components/message-item';

type Message = {
  id: string;
  room_id: string;
  user_id: string;
  content: string;
  timestamp: number | null;
  created_at: string;
  profiles?: { name: string | null } | null;
};

export function ChatPanel({ roomId, onTimestampClick }: { roomId: string; onTimestampClick: (time: number) => void; }) {
  const supabase = useMemo(() => createClient(), []);
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState('');
  const [timestamp, setTimestamp] = useState('');

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*, profiles(name)')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true });
      setMessages((data as Message[]) ?? []);
    };
    void init();

    const channel = supabase
      .channel(`chat:${roomId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` }, (payload) => {
        setMessages((prev) => [...prev, payload.new as Message]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, supabase]);

  const sendMessage = async () => {
    if (!content.trim()) return;
    const parsedTimestamp = timestamp ? Number(timestamp) : null;
    await supabase.from('messages').insert({ room_id: roomId, content, timestamp: Number.isNaN(parsedTimestamp) ? null : parsedTimestamp });
    setContent('');
    setTimestamp('');
  };

  return (
    <aside className="flex h-[70vh] flex-col rounded-lg border border-slate-800 bg-card">
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {messages.map((message) => (
          <MessageItem key={message.id} message={message} onTimestampClick={onTimestampClick} />
        ))}
      </div>
      <div className="space-y-2 border-t border-slate-800 p-3">
        <input placeholder="Message" value={content} onChange={(e) => setContent(e.target.value)} />
        <div className="flex gap-2">
          <input placeholder="Timestamp (sec)" value={timestamp} onChange={(e) => setTimestamp(e.target.value)} />
          <button onClick={sendMessage} className="rounded-md bg-accent px-4 py-2 text-sm font-medium hover:bg-blue-500">Send</button>
        </div>
      </div>
    </aside>
  );
}
