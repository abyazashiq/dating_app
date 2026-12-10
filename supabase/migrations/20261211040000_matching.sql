create table public.availability_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.accounts(id) on delete cascade,
  profile_version integer not null,
  eligible_count integer not null check(eligible_count>=0),
  public_label text not null,
  sufficient boolean not null,
  computed_at timestamptz not null default now(),
  expires_at timestamptz not null default now()+interval '2 minutes'
);
create table public.waitlist (
  user_id uuid primary key references public.accounts(id) on delete cascade,
  status text not null default 'waiting' check(status in ('waiting','notified','withdrawn')),
  created_at timestamptz not null default now()
);
create table public.recommendation_batches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.accounts(id) on delete cascade,
  profile_version integer not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now()+interval '2 days'
);
create table public.recommendations (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.recommendation_batches(id) on delete cascade,
  user_id uuid not null references public.accounts(id) on delete cascade,
  candidate_id uuid not null references public.accounts(id) on delete cascade,
  rank integer not null,
  model_version text not null default 'mutual-v1',
  profile_versions jsonb not null,
  explanation jsonb not null default '[]',
  scores jsonb not null,
  status text not null default 'open' check(status in ('open','interested','passed','expired')),
  expires_at timestamptz not null default now()+interval '2 days',
  created_at timestamptz not null default now(),
  unique(batch_id,candidate_id),
  check(user_id<>candidate_id)
);
create index recommendations_owner_idx on public.recommendations(user_id,expires_at,rank);
alter table public.availability_snapshots enable row level security;
alter table public.waitlist enable row level security;
alter table public.recommendation_batches enable row level security;
alter table public.recommendations enable row level security;
revoke all on public.availability_snapshots,public.waitlist,public.recommendation_batches,public.recommendations from anon,authenticated;
-- No direct select: candidate IDs/private counts/scores stay behind authorized RPC.
