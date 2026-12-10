create table public.plans (
  id text primary key, version integer not null, name text not null,
  amount_paise integer not null check(amount_paise >= 0),
  currency text not null default 'INR' check(currency = 'INR'),
  credits integer not null check(credits > 0), active_days integer not null default 90,
  active boolean not null default true, unique(id,version)
);
insert into public.plans(id,version,name,amount_paise,credits)
values('groundwork-v1',1,'A little common ground',59900,5);
alter table public.plans enable row level security;
create policy plans_read on public.plans for select to authenticated using(active);
grant select on public.plans to authenticated;
revoke insert,update,delete on public.plans from anon,authenticated;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.accounts(id) on delete cascade,
  plan_id text not null references public.plans(id),
  plan_version integer not null,
  amount_paise integer not null check(amount_paise >= 0),
  credits integer not null check(credits > 0),
  active_days integer not null check(active_days>0),
  status text not null default 'pending' check(status in ('pending','succeeded','cancelled')),
  simulated boolean not null default true check(simulated),
  request_key uuid not null,
  created_at timestamptz not null default now(),
  unique(user_id,request_key)
);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  user_id uuid not null references public.accounts(id) on delete cascade,
  provider text not null default 'demo' check(provider='demo'),
  provider_reference text not null unique,
  status text not null check(status in ('succeeded','refunded')),
  simulated boolean not null default true check(simulated),
  created_at timestamptz not null default now()
);
create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.accounts(id) on delete cascade,
  order_id uuid unique references public.orders(id) on delete cascade,
  plan_id text not null references public.plans(id),
  credits_granted integer not null check(credits_granted > 0),
  active_days integer not null default 90,
  active_seconds bigint not null default 0 check(active_seconds >= 0),
  clock_started_at timestamptz,
  status text not null default 'active' check(status in ('active','paused','exited','expired','revoked')),
  created_at timestamptz not null default now()
);
create table public.credit_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.accounts(id) on delete cascade,
  membership_id uuid not null references public.memberships(id) on delete cascade,
  connection_id uuid,
  event_key text not null unique,
  kind text not null check(kind in ('grant','reserve','release','consume','restore','expire')),
  available_delta integer not null,
  reserved_delta integer not null,
  consumed_delta integer not null,
  created_at timestamptz not null default now(),
  check (
    (kind='grant' and available_delta>0 and reserved_delta=0 and consumed_delta=0) or
    (kind='reserve' and available_delta=-1 and reserved_delta=1 and consumed_delta=0) or
    (kind='release' and available_delta=1 and reserved_delta=-1 and consumed_delta=0) or
    (kind='consume' and available_delta=0 and reserved_delta=-1 and consumed_delta=1) or
    (kind='restore' and available_delta=1 and reserved_delta=0 and consumed_delta=-1) or
    (kind='expire' and available_delta<0 and reserved_delta=0 and consumed_delta=0)
  )
);
create table public.credit_reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.accounts(id) on delete cascade,
  membership_id uuid not null references public.memberships(id) on delete cascade,
  connection_id uuid not null,
  status text not null default 'reserved' check(status in ('reserved','released','consumed')),
  expires_at timestamptz not null default now()+interval '7 days',
  extended boolean not null default false,
  generation integer not null default 1 check(generation>0),
  created_at timestamptz not null default now(),
  unique(connection_id,user_id)
);
create index memberships_owner_idx on public.memberships(user_id,status);
create index credit_entries_owner_idx on public.credit_entries(user_id,membership_id);
create index reservations_owner_idx on public.credit_reservations(user_id,status,expires_at);
do $$ declare t text; begin
  foreach t in array array['orders','payments','memberships','credit_entries','credit_reservations'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon,authenticated',t);
    execute format('grant select on public.%I to authenticated',t);
    execute format('create policy owner_read on public.%I for select to authenticated using(user_id=auth.uid())',t);
  end loop;
end $$;
