-- Enable helpful extension
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  video_url text not null,
  video_id text not null,
  title text not null,
  is_private boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.room_members (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  unique(room_id, user_id)
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) <= 2000),
  timestamp numeric(10,2),
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  type text not null check (type in ('play', 'pause', 'seek')),
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.messages enable row level security;
alter table public.events enable row level security;

create policy "profiles_select_self_or_room_members"
on public.profiles for select
using (
  id = auth.uid() or exists (
    select 1 from public.room_members rm_self
    join public.room_members rm_other on rm_self.room_id = rm_other.room_id
    where rm_self.user_id = auth.uid() and rm_other.user_id = profiles.id
  )
);

create policy "profiles_update_self"
on public.profiles for update
using (id = auth.uid())
with check (id = auth.uid());

create policy "rooms_read_member"
on public.rooms for select
using (
  exists (
    select 1 from public.room_members rm where rm.room_id = rooms.id and rm.user_id = auth.uid()
  )
);

create policy "rooms_insert_owner"
on public.rooms for insert
with check (owner_id = auth.uid());

create policy "rooms_owner_update_delete"
on public.rooms for all
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

create policy "members_read_member"
on public.room_members for select
using (
  exists (
    select 1 from public.room_members rm where rm.room_id = room_members.room_id and rm.user_id = auth.uid()
  )
);

create policy "members_insert_self_or_owner"
on public.room_members for insert
with check (
  user_id = auth.uid() or exists (
    select 1 from public.rooms r where r.id = room_members.room_id and r.owner_id = auth.uid()
  )
);

create policy "members_owner_manage"
on public.room_members for update
using (exists (select 1 from public.rooms r where r.id = room_members.room_id and r.owner_id = auth.uid()))
with check (exists (select 1 from public.rooms r where r.id = room_members.room_id and r.owner_id = auth.uid()));

create policy "messages_member_rw"
on public.messages for select
using (
  exists (
    select 1 from public.room_members rm where rm.room_id = messages.room_id and rm.user_id = auth.uid()
  )
);

create policy "messages_member_insert"
on public.messages for insert
with check (
  user_id = auth.uid() and exists (
    select 1 from public.room_members rm where rm.room_id = messages.room_id and rm.user_id = auth.uid()
  )
);

create policy "events_member_rw"
on public.events for select
using (
  exists (
    select 1 from public.room_members rm where rm.room_id = events.room_id and rm.user_id = auth.uid()
  )
);

create policy "events_member_insert"
on public.events for insert
with check (
  user_id = auth.uid() and exists (
    select 1 from public.room_members rm where rm.room_id = events.room_id and rm.user_id = auth.uid()
  )
);

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.events;
