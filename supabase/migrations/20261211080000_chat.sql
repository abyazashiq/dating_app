create table public.messages (
 id uuid primary key default gen_random_uuid(),
 connection_id uuid not null references public.connections(id) on delete cascade,
 sender_id uuid references public.accounts(id) on delete set null,
 client_message_id uuid not null,
 body text not null check(char_length(body) between 1 and 2000),
 kind text not null default 'text' check(kind in ('text','why')),
 related_round_id uuid,
 created_at timestamptz not null default now(),
 deleted_at timestamptz,
 unique(sender_id,client_message_id)
);
create index messages_cursor_idx on public.messages(connection_id,created_at,id);
create table public.notifications (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.accounts(id) on delete cascade,
 category text not null,
 entity_id uuid,
 event_key text unique,
 read_at timestamptz,
 created_at timestamptz not null default now()
);
create index notifications_owner_idx on public.notifications(user_id,read_at,created_at);
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
revoke all on public.messages,public.notifications from anon,authenticated;
grant select on public.notifications to authenticated;
create policy notifications_owner_read on public.notifications for select to authenticated using(user_id=auth.uid());

create table public.media (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.accounts(id) on delete cascade,
 path text not null unique,
 mime_type text not null check(mime_type in ('image/jpeg','image/png','image/webp')),
 size_bytes integer not null check(size_bytes between 1 and 5242880),
 created_at timestamptz not null default now()
);
alter table public.media enable row level security;
revoke all on public.media from anon,authenticated;
