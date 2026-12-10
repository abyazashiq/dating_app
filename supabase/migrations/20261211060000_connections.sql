create table public.interests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.accounts(id) on delete cascade,
  target_id uuid not null references public.accounts(id) on delete cascade,
  recommendation_id uuid references public.recommendations(id) on delete set null,
  status text not null check(status in ('pending','withdrawn','accepted','declined','expired')),
  created_at timestamptz not null default now(),
  unique(user_id,target_id), check(user_id<>target_id)
);
create table public.connections (
  id uuid primary key default gen_random_uuid(),
  user_low uuid not null references public.accounts(id) on delete cascade,
  user_high uuid not null references public.accounts(id) on delete cascade,
  cohort text not null,
  state text not null default 'reserved' check(state in ('reserved','qualified','closed','blocked','expired')),
  state_version integer not null default 1,
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  check(user_low<user_high)
);
create unique index connections_active_pair_idx on public.connections(user_low,user_high)
  where state in ('reserved','qualified');
create table public.connection_members (
  connection_id uuid not null references public.connections(id) on delete cascade,
  user_id uuid not null references public.accounts(id) on delete cascade,
  last_read_at timestamptz,
  primary key(connection_id,user_id)
);
create table public.qualification_confirmations (
  connection_id uuid not null references public.connections(id) on delete cascade,
  user_id uuid not null references public.accounts(id) on delete cascade,
  confirmed boolean not null,
  created_at timestamptz not null default now(),
  primary key(connection_id,user_id)
);
create table public.outcomes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.accounts(id) on delete cascade,
  category text not null check(category in ('found_connection','exploring','taking_break','dissatisfied','other','prefer_not_to_say')),
  created_at timestamptz not null default now()
);
create index interests_target_idx on public.interests(target_id,status);
create index connection_members_user_idx on public.connection_members(user_id);
alter table public.credit_reservations add constraint reservations_connection_fk
  foreign key(connection_id) references public.connections(id) on delete cascade;
alter table public.credit_entries add constraint credits_connection_fk
  foreign key(connection_id) references public.connections(id) on delete set null;
do $$ declare t text; begin
  foreach t in array array['interests','connections','connection_members','qualification_confirmations','outcomes'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon,authenticated',t);
  end loop;
end $$;
-- Access policies/RPC added in integration after block/moderation schema exists.
