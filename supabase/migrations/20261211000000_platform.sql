-- Infrastructure; do not reset remote databases.
create table public.rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  scope text not null,
  window_start timestamptz not null,
  count integer not null default 1 check (count > 0),
  primary key (user_id, scope)
);
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;

create function public.check_rate_limit(p_scope text, p_limit integer default 40)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  if auth.uid() is null or p_limit < 1 or p_limit > 120 or p_scope is null
   or p_scope <> all(array[
    'http:read','http:write','identity:profile','identity:consent',
    'matching:availability','matching:waitlist','matching:refresh',
    'membership:order','membership:pay','membership:cancel','membership:reconcile',
    'connections:interest','connections:qualify','connections:close','connections:mode','connections:outcome',
    'chat:send','chat:notification','account:activity','games:create','games:mutate',
    'media:read','media:mutate','trust-rpc','trust:block','trust:unblock','trust:report',
    'trust:settings','trust:moderate','trust:restore-credit','trust:case-context',
    'trust:export','trust:record-export','trust:metrics'
   ]) then return false; end if;
  insert into public.rate_limits(user_id,scope,window_start,count)
    values(auth.uid(),p_scope,date_trunc('minute',now()),1)
  on conflict(user_id,scope) do update set
    count = case when public.rate_limits.window_start = date_trunc('minute',now())
      then least(public.rate_limits.count + 1,121) else 1 end,
    window_start = date_trunc('minute',now())
  returning count into n;
  return n <= p_limit;
end $$;
revoke all on function public.check_rate_limit(text,integer) from public;
grant execute on function public.check_rate_limit(text,integer) to authenticated;

create table public.outbox (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique,
  category text not null,
  entity_id uuid,
  status text not null default 'pending' check(status in ('pending','processing','completed','failed')),
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.outbox enable row level security;
revoke all on public.outbox from anon, authenticated;
create index outbox_pending_idx on public.outbox(status,next_attempt_at);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_id uuid,
  created_at timestamptz not null default now()
);
alter table public.audit_events enable row level security;
revoke all on public.audit_events from anon, authenticated;
