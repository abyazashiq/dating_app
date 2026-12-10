create schema if not exists research;
revoke all on schema research from public,anon,authenticated;
create table public.research_consent (
  user_id uuid primary key references public.accounts(id) on delete cascade,
  scope text not null default 'aggregate-research',
  version text not null check(version='2026-12-11'),
  active boolean not null default false,
  updated_at timestamptz not null default now()
);
create table public.research_consent_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.accounts(id) on delete cascade,
  version text not null,
  active boolean not null,
  created_at timestamptz not null default now()
);
-- This table never contains app user IDs, personal data, or inferred profiles.
create table research.synthetic_cohort (
  fixture_id integer primary key,
  cohort text not null check(cohort='synthetic-research-demo'),
  consent_active boolean not null default false,
  relocation text not null check(relocation in ('open','not_sure_or_not_open'))
);
-- Authored fixtures, NOT observed members, results, or traction.
insert into research.synthetic_cohort(fixture_id,cohort,consent_active,relocation)
select n,'synthetic-research-demo',true,case when n<=80 then 'open' else 'not_sure_or_not_open' end
from generate_series(1,120) n;
create table public.aggregate_releases (
  id uuid primary key default gen_random_uuid(),
  report_key text not null check(report_key='synthetic-relocation-v1'),
  cohort text not null check(cohort='synthetic-research-demo'),
  cells jsonb not null,
  released_at timestamptz not null default now()
);
create table public.metric_events (
  user_id uuid primary key references public.accounts(id) on delete cascade,
  outcome text not null check(outcome in ('positive','dissatisfied','unknown')),
  updated_at timestamptz not null default now()
);
alter table public.metric_events enable row level security;
revoke all on public.metric_events from anon,authenticated;
grant select on public.metric_events to authenticated;
create policy metrics_own on public.metric_events for select to authenticated using(user_id=auth.uid());
create function public.research_record_outcome(p_outcome text)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_actor uuid:=public.trust_require_actor();
begin
  insert into public.metric_events(user_id,outcome) values(v_actor,p_outcome)
    on conflict(user_id) do update set outcome=excluded.outcome,updated_at=now();
  return true;
end $$;
alter table public.research_consent enable row level security;
alter table public.research_consent_history enable row level security;
alter table public.aggregate_releases enable row level security;
alter table research.synthetic_cohort enable row level security;
revoke all on public.research_consent,public.research_consent_history,public.aggregate_releases,research.synthetic_cohort from anon,authenticated;
grant select on public.research_consent,public.research_consent_history to authenticated;
create policy research_consent_own on public.research_consent for select to authenticated using(user_id=auth.uid());
create policy research_history_own on public.research_consent_history for select to authenticated using(user_id=auth.uid());
create function public.research_set_consent(p_active boolean,p_version text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_actor uuid:=public.trust_require_actor();
begin
  if p_version<>'2026-12-11' or p_active is null then raise exception 'invalid consent' using errcode='22023'; end if;
  insert into public.research_consent(user_id,version,active) values(v_actor,p_version,p_active)
    on conflict(user_id) do update set version=excluded.version,active=excluded.active,updated_at=now();
  insert into public.research_consent_history(user_id,version,active) values(v_actor,p_version,p_active);
  return jsonb_build_object('active',p_active,'version',p_version);
end $$;
-- One approved binary partition. No cross-tabs, overlapping releases, user filters,
-- sensitive segmentation, exact denominator on suppressed output, or raw downloads.
create function public.research_dashboard()
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_cells jsonb; v_time timestamptz;
begin
  perform public.trust_require_actor(true);
  select cells,released_at into v_cells,v_time from public.aggregate_releases
    where report_key='synthetic-relocation-v1' order by released_at desc limit 1;
  return jsonb_build_object('cohort','synthetic-research-demo','synthetic',true,
    'minimumGroup',30,'minimumComplement',30,'cells',coalesce(v_cells,'[]'::jsonb),
    'releasedAt',v_time,'notice','Authored fictional fixtures only; not business results. Suppression is not proof of anonymity.');
end $$;
create function public.research_release()
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_total integer; v_cells jsonb;
begin
  perform public.trust_require_actor(true);
  perform pg_advisory_xact_lock(100009);
  if exists(select 1 from public.aggregate_releases where released_at>now()-interval '24 hours') then
    return public.research_dashboard();
  end if;
  select count(*) into v_total from research.synthetic_cohort where consent_active;
  select jsonb_agg(jsonb_build_object('label',x.label,'count',
    case when x.n>=30 and v_total-x.n>=30 then x.n else null end,
    'suppressed',not(x.n>=30 and v_total-x.n>=30)) order by x.label)
    into v_cells from (
      select labels.label,count(s.fixture_id)::integer n
      from (values('open'),('not_sure_or_not_open')) labels(label)
      left join research.synthetic_cohort s on s.relocation=labels.label and s.consent_active
      group by labels.label
    ) x;
  insert into public.aggregate_releases(report_key,cohort,cells)
    values('synthetic-relocation-v1','synthetic-research-demo',v_cells);
  insert into public.audit_events(actor_id,action) values(auth.uid(),'research.release');
  return public.research_dashboard();
end $$;
-- Actual account counts only. Explicitly unknown outcomes until M06 integration;
-- no inferred positive exits, paid counts, or fictional conversion rates.
create function public.research_operational_metrics()
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_result jsonb;
begin
  perform public.trust_require_actor(true);
  select jsonb_build_object(
    'cohort','evaluation','synthetic',true,'denominator','all evaluation accounts, excluding staff and deleted accounts',
    'members',count(*),'active',count(*) filter(where status='active'),
    'paused',count(*) filter(where discovery_state='paused'),
    'exitedOutcomeUnknown',count(*) filter(where discovery_state='exited'),
    'suspended',count(*) filter(where status='suspended'),
    'inactive30Days',count(*) filter(where last_active < now()-interval '30 days'),
    'lastActiveUnknown',count(*) filter(where last_active is null),
    'demoActivations',null,'mutualInterests',null,'qualifiedIntroductions',null,
    'positiveExits',null,'dissatisfiedExits',null,
    'selfReportedPositive',(select count(*) from public.metric_events m join public.accounts a on a.id=m.user_id
      where m.outcome='positive' and a.cohort='evaluation' and a.mode='evaluation' and a.role='member' and a.status<>'deleted'),
    'selfReportedDissatisfied',(select count(*) from public.metric_events m join public.accounts a on a.id=m.user_id
      where m.outcome='dissatisfied' and a.cohort='evaluation' and a.mode='evaluation' and a.role='member' and a.status<>'deleted'),
    'selfReportedUnknown',(select count(*) from public.metric_events m join public.accounts a on a.id=m.user_id
      where m.outcome='unknown' and a.cohort='evaluation' and a.mode='evaluation' and a.role='member' and a.status<>'deleted'),
    'noOutcomeResponse',count(*) filter(where not exists(select 1 from public.metric_events m where m.user_id=accounts.id)),
    'limitations','Payment, connection and self-reported outcome metrics await domain integration. Inactivity is never a positive exit.'
  ) into v_result from public.accounts where cohort='evaluation' and mode='evaluation' and role='member' and status<>'deleted';
  return v_result;
end $$;
revoke all on function public.research_set_consent(boolean,text),public.research_dashboard(),
  public.research_release(),public.research_operational_metrics(),public.research_record_outcome(text) from public,anon,authenticated;
grant execute on function public.research_set_consent(boolean,text),public.research_dashboard(),
  public.research_release(),public.research_operational_metrics(),public.research_record_outcome(text) to authenticated;
