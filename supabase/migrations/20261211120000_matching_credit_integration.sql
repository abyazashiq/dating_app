-- Reviewed integration layer, runs only after all domain schemas.
create table public.matching_readiness (
  user_id uuid primary key references public.accounts(id) on delete cascade,
  profile_version integer not null,
  ready boolean not null,
  updated_at timestamptz not null default now()
);
create table public.matching_scores (
  user_id uuid not null references public.accounts(id) on delete cascade,
  candidate_id uuid not null references public.accounts(id) on delete cascade,
  profile_version integer not null,
  candidate_version integer not null,
  directional_a double precision not null,
  directional_b double precision not null,
  mutual double precision not null,
  coverage double precision not null,
  feasibility double precision not null,
  rank_score double precision not null,
  eligible boolean not null,
  model_version text not null default 'mutual-v2',
  explanation jsonb not null default '[]',
  expires_at timestamptz not null default now()+interval '2 minutes',
  primary key(user_id,candidate_id), check(user_id<>candidate_id)
);
alter table public.matching_readiness enable row level security;
alter table public.matching_scores enable row level security;
revoke all on public.matching_readiness,public.matching_scores from anon,authenticated;
grant all on public.matching_readiness,public.matching_scores to service_role;
create index matching_scores_rank_idx on public.matching_scores(user_id,expires_at,rank_score desc);

create function public.internal_account_active(p_user_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.accounts where id=p_user_id and status='active'
 and mode='evaluation' and cohort='evaluation');
$$;
revoke all on function public.internal_account_active(uuid) from public,anon,authenticated;

create function public.internal_balance(p_user_id uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object(
    'available',coalesce(sum(available_delta),0),
    'reserved',coalesce(sum(reserved_delta),0),
    'consumed',coalesce(sum(consumed_delta),0))
  from public.credit_entries where user_id=p_user_id;
$$;
revoke all on function public.internal_balance(uuid) from public,anon,authenticated;

create function public.membership_balance()
returns jsonb language sql stable security definer set search_path='' as $$
  select public.internal_balance(auth.uid()) || jsonb_build_object('available',
   coalesce((select sum(e.available_delta) from public.credit_entries e
    join public.memberships m on m.id=e.membership_id
    where e.user_id=auth.uid() and m.status in ('active','paused','exited')
    and m.active_seconds+coalesce(extract(epoch from now()-m.clock_started_at),0)<m.active_days*86400),0))
  where public.internal_account_active(auth.uid());
$$;
revoke all on function public.membership_balance() from public;
grant execute on function public.membership_balance() to authenticated;

create function public.internal_active_membership(p_user_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select public.internal_account_active(p_user_id) and exists(select 1 from public.memberships m where m.user_id=p_user_id and m.status='active'
  and m.active_seconds+coalesce(extract(epoch from now()-m.clock_started_at),0) < m.active_days*86400
  and (select coalesce(sum(e.available_delta),0) from public.credit_entries e where e.membership_id=m.id)>0);
$$;
revoke all on function public.internal_active_membership(uuid) from public,anon,authenticated;

create function public.internal_pair_eligible(p_a uuid,p_b uuid,p_requester_paid boolean default true)
returns boolean language sql stable security definer set search_path='' as $$
 select p_a<>p_b and exists(
  select 1 from public.accounts a join public.accounts b on b.id=p_b
  join public.member_profiles ap on ap.user_id=a.id join public.member_profiles bp on bp.user_id=b.id
  join public.partner_preferences ax on ax.user_id=a.id join public.partner_preferences bx on bx.user_id=b.id
  where a.id=p_a and a.mode='evaluation' and b.mode=a.mode and a.cohort=b.cohort
   and a.role='member' and b.role='member'
   and a.status='active' and b.status='active' and a.onboarding_complete and b.onboarding_complete
   and a.dob<=current_date-interval '18 years' and b.dob<=current_date-interval '18 years'
   and (not p_requester_paid or a.discovery_state='active') and b.discovery_state='active'
   and b.last_active>now()-interval '14 days'
   and extract(year from age(b.dob)) between ax.min_age and ax.max_age
   and extract(year from age(a.dob)) between bx.min_age and bx.max_age
   and bp.gender=any(ax.genders) and ap.gender=any(bx.genders)
   and bp.city_id=any(ax.city_ids) and ap.city_id=any(bx.city_ids)
   and bp.intention=any(ax.intentions) and ap.intention=any(bx.intentions)
   and (not p_requester_paid or public.internal_active_membership(a.id))
   and public.internal_active_membership(b.id)
   and not exists(select 1 from public.blocks bl where (bl.blocker_id=p_a and bl.blocked_id=p_b) or (bl.blocker_id=p_b and bl.blocked_id=p_a))
   and not exists(select 1 from public.trust_restrictions t where t.user_id in(p_a,p_b))
   and not exists(select 1 from public.trust_settings t where t.user_id in(p_a,p_b) and t.focus_mode)
   and not exists(select 1 from public.interests i where ((i.user_id=p_a and i.target_id=p_b) or (i.user_id=p_b and i.target_id=p_a)) and i.status='declined')
   and not exists(select 1 from public.connections c where c.user_low=least(p_a,p_b) and c.user_high=greatest(p_a,p_b) and c.state in ('reserved','qualified'))
   and (select count(*) from public.connections c where (c.user_low=p_a or c.user_high=p_a) and c.state in ('reserved','qualified'))<2
   and (select count(*) from public.connections c where (c.user_low=p_b or c.user_high=p_b) and c.state in ('reserved','qualified'))<2
 );
$$;
revoke all on function public.internal_pair_eligible(uuid,uuid,boolean) from public,anon,authenticated;

create function public.matching_shortlist(p_user_id uuid)
returns table(candidate_id uuid) language sql stable security definer set search_path='' as $$
 select b.id from public.accounts b where public.internal_pair_eligible(p_user_id,b.id,false)
 order by b.last_active desc,b.id limit 100;
$$;
revoke all on function public.matching_shortlist(uuid) from public,anon,authenticated;
grant execute on function public.matching_shortlist(uuid) to service_role;

create function public.internal_ready(p_user_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.matching_readiness r join public.accounts a on a.id=r.user_id
 where r.user_id=p_user_id and r.ready and r.profile_version=a.profile_version);
$$;
revoke all on function public.internal_ready(uuid) from public,anon,authenticated;

create function public.internal_supply(p_user_id uuid)
returns integer language sql stable security definer set search_path='' as $$
 select count(*)::integer from public.matching_scores s
 join public.accounts a on a.id=s.user_id join public.accounts b on b.id=s.candidate_id
 where s.user_id=p_user_id and s.expires_at>now() and s.profile_version=a.profile_version
 and s.model_version='mutual-v2'
 and s.candidate_version=b.profile_version and s.eligible
 and s.directional_a>=0.55 and s.directional_b>=0.55 and s.mutual>=0.65 and s.coverage>=0.50
 and public.internal_pair_eligible(s.user_id,s.candidate_id,false);
$$;
revoke all on function public.internal_supply(uuid) from public,anon,authenticated;

create function public.refresh_availability()
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); n integer; ready boolean; label text; pv integer;
begin
 if not public.check_rate_limit('matching:availability',12) then raise exception 'RATE_LIMITED'; end if;
 if u is null then raise exception 'NOT_FOUND'; end if;
 select profile_version into pv from public.accounts where id=u and status='active';
 if not found then raise exception 'NOT_FOUND'; end if;
 ready:=public.internal_ready(u); n:=case when ready then public.internal_supply(u) else 0 end;
 label:=case when not ready then 'Your essential story needs a little more context'
 when n<5 then 'Not enough available activity to begin'
 when n<10 then 'An estimated 5–9 fictional members may align'
 when n<20 then 'An estimated 10–19 fictional members may align'
 when n<40 then 'An estimated 20–39 fictional members may align'
 else 'An estimated 40+ fictional members may align' end;
 insert into public.availability_snapshots(user_id,profile_version,eligible_count,public_label,sufficient)
 values(u,pv,n,label,ready and n>=5);
 return jsonb_build_object('ready',ready,'sufficient',ready and n>=5,'label',label,'fictional',true,'computedAt',now());
end $$;
revoke all on function public.refresh_availability() from public;
grant execute on function public.refresh_availability() to authenticated;

create function public.join_waitlist()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not public.check_rate_limit('matching:waitlist',10) then raise exception 'RATE_LIMITED'; end if;
 if not public.internal_account_active(auth.uid()) then raise exception 'NOT_FOUND'; end if;
 insert into public.waitlist(user_id) values(auth.uid())
 on conflict(user_id) do update set status='waiting';
 return '{"waiting":true}'::jsonb;
end $$;
revoke all on function public.join_waitlist() from public;
grant execute on function public.join_waitlist() to authenticated;

create function public.create_demo_order(p_plan_id text,p_request_key uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); p public.plans; o public.orders;
begin
 if not public.check_rate_limit('membership:order',10) then raise exception 'RATE_LIMITED'; end if;
 perform 1 from public.accounts where id=u and role='member' and status='active' and mode='evaluation' and cohort='evaluation' for update;
 if not found then raise exception 'DEMO_ONLY'; end if;
 select * into o from public.orders where user_id=u and request_key=p_request_key;
 if found then return to_jsonb(o)-'user_id'-'request_key'; end if;
 if not public.internal_ready(u) then raise exception 'NOT_READY'; end if;
 if public.internal_supply(u)<5 then raise exception 'INSUFFICIENT_SUPPLY'; end if;
 if (public.membership_balance()->>'available')::integer>0 then raise exception 'STALE_STATE'; end if;
 select * into p from public.plans where id=p_plan_id and active;
 if not found then raise exception 'NOT_FOUND'; end if;
 insert into public.orders(user_id,plan_id,plan_version,amount_paise,credits,active_days,request_key)
 values(u,p.id,p.version,p.amount_paise,p.credits,p.active_days,p_request_key) returning * into o;
 return to_jsonb(o)-'user_id'-'request_key';
end $$;
revoke all on function public.create_demo_order(text,uuid) from public;
grant execute on function public.create_demo_order(text,uuid) to authenticated;

create function public.pay_demo_order(p_order_id uuid,p_request_key uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); o public.orders; m uuid;
begin
 if not public.check_rate_limit('membership:pay',10) then raise exception 'RATE_LIMITED'; end if;
 perform 1 from public.accounts where id=u and role='member' and status='active' and mode='evaluation' and cohort='evaluation' for update;
 if not found then raise exception 'DEMO_ONLY'; end if;
 select * into o from public.orders where id=p_order_id and user_id=u for update;
 if not found then raise exception 'NOT_FOUND'; end if;
 if o.status='succeeded' then return to_jsonb(o)-'user_id'-'request_key'; end if;
 if o.status<>'pending' then raise exception 'STALE_STATE'; end if;
 if not public.internal_ready(u) then raise exception 'NOT_READY'; end if;
 if public.internal_supply(u)<5 then raise exception 'INSUFFICIENT_SUPPLY'; end if;
 if (public.membership_balance()->>'available')::integer>0 then raise exception 'STALE_STATE'; end if;
 insert into public.payments(order_id,user_id,provider_reference,status)
 values(o.id,u,'demo:'||o.id::text,'succeeded');
 insert into public.memberships(user_id,order_id,plan_id,credits_granted,active_days,clock_started_at)
 values(u,o.id,o.plan_id,o.credits,o.active_days,now()) returning id into m;
 insert into public.credit_entries(user_id,membership_id,event_key,kind,available_delta,reserved_delta,consumed_delta)
 values(u,m,'grant:'||o.id,'grant',o.credits,0,0);
 update public.orders set status='succeeded' where id=o.id returning * into o;
 update public.accounts set discovery_state='active' where id=u;
 insert into public.audit_events(actor_id,action,entity_id) values(u,'demo_payment_succeeded',o.id);
 return to_jsonb(o)-'user_id'-'request_key';
end $$;
revoke all on function public.pay_demo_order(uuid,uuid) from public;
grant execute on function public.pay_demo_order(uuid,uuid) to authenticated;

create function public.cancel_demo_order(p_order_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare o public.orders;
begin
 if not public.check_rate_limit('membership:cancel',10) then raise exception 'RATE_LIMITED'; end if;
 if not public.internal_account_active(auth.uid()) then raise exception 'NOT_FOUND'; end if;
 select * into o from public.orders where id=p_order_id and user_id=auth.uid() for update;
 if not found then raise exception 'NOT_FOUND'; end if;
 if o.status='pending' then update public.orders set status='cancelled' where id=o.id returning * into o; end if;
 return to_jsonb(o)-'user_id'-'request_key';
end $$;
revoke all on function public.cancel_demo_order(uuid) from public;
grant execute on function public.cancel_demo_order(uuid) to authenticated;
