# WatchVibe

Production-ready MVP for synchronized YouTube watch parties with realtime chat and timestamp comments.

## Stack

- Next.js 14 App Router + TypeScript
- Tailwind CSS dark UI
- Supabase Auth/Postgres/Realtime/RLS
- YouTube Iframe Player API

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` from `.env.example` and fill Supabase keys.
3. In Supabase SQL editor, run `supabase/schema.sql`.
4. In Supabase Auth providers:
   - Enable Google OAuth and set redirect URL: `http://localhost:3000/api/auth/callback`
   - Enable email/password auth
5. Start app:
   ```bash
   npm run dev
   ```

## Security Model

- Every table has RLS enabled.
- Room-based access checks are enforced through policies.
- Messages/events are insertable only by current authenticated room members.
- Owner controls room and can manage members.

## Realtime Channels

- Playback sync channel: `room:{room_id}`
- Chat inserts via Postgres realtime on `messages`
- Sync events persisted in `events`

## MVP Routes

Public:
- `/`
- `/login`
- `/signup`

Protected:
- `/dashboard`
- `/room/create`
- `/room/join`
- `/room/[id]`
- `/settings`

## Notes

- Late joiners are expected to receive latest sync event from active participants; for stricter behavior, query latest event in `events` when room mounts.
- Conflict handling is last-event-wins using event timestamp (`sentAt`).
