import { formatTime } from '@/lib/utils';

type Message = {
  id: string;
  content: string;
  created_at: string;
  timestamp: number | null;
  profiles?: { name: string | null } | null;
};

export function MessageItem({ message, onTimestampClick }: { message: Message; onTimestampClick: (time: number) => void }) {
  return (
    <div className="rounded-md border border-slate-800 p-2 text-sm">
      <p className="mb-1 text-xs text-muted">{message.profiles?.name ?? 'User'}</p>
      {message.timestamp !== null && (
        <button onClick={() => onTimestampClick(message.timestamp!)} className="mb-1 text-xs text-accent hover:underline">
          @{formatTime(message.timestamp)}
        </button>
      )}
      <p>{message.content}</p>
    </div>
  );
}
