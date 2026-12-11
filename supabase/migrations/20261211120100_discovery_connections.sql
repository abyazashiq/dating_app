create function public.get_discovery()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid(); result jsonb;
begin
 if not public.internal_active_membership(u) then raise exception 'NOT_ACTIVATED'; end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',r.id,'display_name',p.display_name,'age',extract(year from age(a.dob)),
  'city',p.city_id,'bio',p.bio,'avatar_seed',p.avatar_seed,
  'avatar_media_id',(select m.id from public.media m where m.user_id=a.id and m.deleted_at is null order by m.created_at desc,m.id limit 1),
  'explanation',r.explanation,'label',case when (r.scores->>'mutual')::double precision>=0.8 then 'Strong alignment' else 'Worth exploring' end,
  'fictional',true) order by r.rank),'[]'::jsonb) into result
 from public.recommendations r join public.accounts a on a.id=r.candidate_id
 join public.member_profiles p on p.user_id=a.id
 join public.accounts viewer on viewer.id=u
 where r.user_id=u and r.status='open' and r.expires_at>now() and r.model_version='mutual-v2'
 and (r.profile_versions->>'viewer')::integer=viewer.profile_version
 and (r.profile_versions->>'candidate')::integer=a.profile_version
 and public.internal_pair_eligible(u,a.id,true);
 return result;
end $$;
revoke all on function public.get_discovery() from public;
grant execute on function public.get_discovery() to authenticated;

create function public.refresh_discovery()
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); batch uuid; pv integer; last_batch timestamptz;
begin
 if not public.check_rate_limit('matching:refresh',10) then raise exception 'RATE_LIMITED'; end if;
 perform 1 from public.accounts where id=u and status='active' for update;
 if not public.internal_active_membership(u) then raise exception 'NOT_ACTIVATED'; end if;
 if not public.internal_ready(u) then raise exception 'NOT_READY'; end if;
 if jsonb_array_length(public.get_discovery())>0 then return public.get_discovery(); end if;
 select max(created_at) into last_batch from public.recommendation_batches where user_id=u;
 if last_batch>now()-interval '30 seconds' then return '[]'::jsonb; end if;
 select profile_version into pv from public.accounts where id=u;
 insert into public.recommendation_batches(user_id,profile_version) values(u,pv) returning id into batch;
 insert into public.recommendations(batch_id,user_id,candidate_id,rank,profile_versions,explanation,scores)
 select batch,u,s.candidate_id,row_number() over(order by s.rank_score desc,s.candidate_id),
 jsonb_build_object('viewer',s.profile_version,'candidate',s.candidate_version),s.explanation,
 jsonb_build_object('mutual',s.mutual,'coverage',s.coverage,'feasibility',s.feasibility)
 from public.matching_scores s join public.accounts b on b.id=s.candidate_id
 where s.user_id=u and s.profile_version=pv and s.candidate_version=b.profile_version
 and s.model_version='mutual-v2'
 and s.expires_at>now() and s.eligible and s.directional_a>=0.55 and s.directional_b>=0.55
 and s.mutual>=0.65 and s.coverage>=0.5 and public.internal_pair_eligible(u,b.id,true)
 order by s.rank_score desc,
   (select count(*) from public.recommendations e where e.candidate_id=s.candidate_id and e.created_at>now()-interval '7 days'),
   s.candidate_id limit 5;
 return public.get_discovery();
end $$;
revoke all on function public.refresh_discovery() from public;
grant execute on function public.refresh_discovery() to authenticated;

create function public.can_access_connection(p_connection_id uuid,p_require_active boolean default true)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.connections c
 join public.accounts a on a.id=c.user_low join public.accounts b on b.id=c.user_high
 where c.id=p_connection_id and auth.uid() in(c.user_low,c.user_high)
 and a.status='active' and b.status='active' and a.cohort=b.cohort
 and not exists(select 1 from public.trust_restrictions t where t.user_id in(c.user_low,c.user_high))
 and (not p_require_active or c.state in ('reserved','qualified'))
 and c.state<>'blocked'
 and not exists(select 1 from public.blocks bl where
 (bl.blocker_id=c.user_low and bl.blocked_id=c.user_high) or (bl.blocker_id=c.user_high and bl.blocked_id=c.user_low)));
$$;
revoke all on function public.can_access_connection(uuid,boolean) from public;
grant execute on function public.can_access_connection(uuid,boolean) to authenticated;

create function public.internal_reserve(p_user_id uuid,p_connection_id uuid)
returns void language plpgsql security definer set search_path='' as $$
declare m uuid; reservation uuid; generation integer;
begin
 select m1.id into m from public.memberships m1 where m1.user_id=p_user_id and m1.status in ('active','paused','exited')
 and m1.active_seconds+coalesce(extract(epoch from now()-m1.clock_started_at),0)<m1.active_days*86400
 and (select coalesce(sum(e.available_delta),0) from public.credit_entries e where e.membership_id=m1.id)>0
 order by m1.created_at,m1.id limit 1 for update;
 if m is null then raise exception 'NO_CREDITS'; end if;
 insert into public.credit_reservations(user_id,membership_id,connection_id) values(p_user_id,m,p_connection_id)
 on conflict(connection_id,user_id) do update set membership_id=excluded.membership_id,status='reserved',
   expires_at=now()+interval '7 days',extended=false,generation=public.credit_reservations.generation+1
 where public.credit_reservations.status='released'
 returning id,credit_reservations.generation into reservation,generation;
 if reservation is null then raise exception 'STALE_STATE'; end if;
 insert into public.credit_entries(user_id,membership_id,connection_id,event_key,kind,available_delta,reserved_delta,consumed_delta)
 values(p_user_id,m,p_connection_id,'reserve:'||reservation||':'||generation,'reserve',-1,1,0);
end $$;
revoke all on function public.internal_reserve(uuid,uuid) from public,anon,authenticated;

create function public.internal_release(p_connection_id uuid)
returns void language plpgsql security definer set search_path='' as $$
declare r public.credit_reservations;
begin
 for r in select * from public.credit_reservations where connection_id=p_connection_id and status='reserved' order by user_id for update loop
  insert into public.credit_entries(user_id,membership_id,connection_id,event_key,kind,available_delta,reserved_delta,consumed_delta)
  values(r.user_id,r.membership_id,p_connection_id,'release:'||r.id||':'||r.generation,'release',1,-1,0) on conflict(event_key) do nothing;
  update public.credit_reservations set status='released' where id=r.id;
 end loop;
end $$;
revoke all on function public.internal_release(uuid) from public,anon,authenticated;

create function public.respond_recommendation(p_recommendation_id uuid,p_action text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r public.recommendations; c uuid; target uuid; pv integer; cv integer;
begin
 if not public.check_rate_limit('connections:interest',20) then raise exception 'RATE_LIMITED'; end if;
 if p_action not in ('interest','pass') then raise exception 'STALE_STATE'; end if;
 select candidate_id into target from public.recommendations where id=p_recommendation_id and user_id=u;
 if target is null then raise exception 'NOT_FOUND'; end if;
 -- Lock all cross-row transitions in canonical account order.
 perform 1 from public.accounts where id in(u,target) order by id for update;
 select * into r from public.recommendations where id=p_recommendation_id and user_id=u for update;
 select id into c from public.connections where user_low=least(u,target) and user_high=greatest(u,target) and state in ('reserved','qualified');
 if c is not null and r.status='interested' and p_action='interest' then return jsonb_build_object('connectionId',c); end if;
 if r.status='passed' and p_action='pass' then return '{"connectionId":null}'::jsonb; end if;
 if r.expires_at<=now() or r.model_version<>'mutual-v2' or r.status not in ('open','interested') then raise exception 'STALE_STATE'; end if;
 select profile_version into pv from public.accounts where id=u;
 select profile_version into cv from public.accounts where id=target;
 if (r.profile_versions->>'viewer')::integer<>pv or (r.profile_versions->>'candidate')::integer<>cv then raise exception 'STALE_STATE'; end if;
 if not public.internal_pair_eligible(u,target,true) then raise exception 'CAPACITY_FULL'; end if;
 if p_action='pass' then
  update public.recommendations set status='passed' where id=r.id;
  insert into public.interests(user_id,target_id,recommendation_id,status) values(u,target,r.id,'declined')
  on conflict(user_id,target_id) do update set status='declined',recommendation_id=excluded.recommendation_id;
  return '{"connectionId":null}'::jsonb;
 end if;
 update public.recommendations set status='interested' where id=r.id;
 insert into public.interests(user_id,target_id,recommendation_id,status) values(u,target,r.id,'pending')
 on conflict(user_id,target_id) do update set status='pending',recommendation_id=excluded.recommendation_id;
 if exists(select 1 from public.interests i join public.recommendations previous on previous.id=i.recommendation_id
  where i.user_id=target and i.target_id=u and i.status='pending'
   and previous.model_version='mutual-v2' and previous.expires_at>now()
   and (previous.profile_versions->>'viewer')::integer=cv
   and (previous.profile_versions->>'candidate')::integer=pv) then
  insert into public.connections(user_low,user_high,cohort)
  select least(u,target),greatest(u,target),cohort from public.accounts where id=u returning id into c;
  insert into public.connection_members(connection_id,user_id) values(c,u),(c,target);
  perform public.internal_reserve(least(u,target),c);
  perform public.internal_reserve(greatest(u,target),c);
  update public.interests set status='accepted' where (user_id=u and target_id=target) or (user_id=target and target_id=u);
  insert into public.outbox(event_key,category,entity_id) values('connection:'||c,'connection_created',c) on conflict do nothing;
 end if;
 return jsonb_build_object('connectionId',c);
end $$;
revoke all on function public.respond_recommendation(uuid,text) from public;
grant execute on function public.respond_recommendation(uuid,text) to authenticated;

create function public.internal_reciprocal_participation(p_connection_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select (select count(distinct sender_id) from public.messages
  where connection_id=p_connection_id and deleted_at is null)=2
 or exists(select 1 from public.game_rounds r join public.game_sessions s on s.id=r.session_id
  where s.connection_id=p_connection_id and r.state='revealed'
   and (select count(*) from public.game_answers a where a.round_id=r.id)=2);
$$;
revoke all on function public.internal_reciprocal_participation(uuid) from public,anon,authenticated;

create function public.get_connection(p_connection_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not public.can_access_connection(p_connection_id,false) then raise exception 'NOT_FOUND'; end if;
 select jsonb_build_object('id',c.id,'display_name',p.display_name,'state',c.state,
 'state_version',c.state_version,'created_at',c.created_at,'partnerId',p.user_id,'fictional',true,
 'reciprocalParticipation',public.internal_reciprocal_participation(c.id),
 'ownConfirmation',(select confirmed from public.qualification_confirmations q where q.connection_id=c.id and q.user_id=auth.uid()))
 into result from public.connections c join public.member_profiles p
 on p.user_id=case when c.user_low=auth.uid() then c.user_high else c.user_low end where c.id=p_connection_id;
 return result;
end $$;
revoke all on function public.get_connection(uuid) from public;
grant execute on function public.get_connection(uuid) to authenticated;

create function public.list_connections()
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(public.get_connection(c.id)-'partnerId' order by c.created_at desc),'[]'::jsonb)
 from public.connections c where auth.uid() in(c.user_low,c.user_high) and public.can_access_connection(c.id,false);
$$;
revoke all on function public.list_connections() from public;
grant execute on function public.list_connections() to authenticated;

create function public.qualify_connection(p_connection_id uuid,p_confirmed boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.connections; r public.credit_reservations;
begin
 if not public.check_rate_limit('connections:qualify',20) then raise exception 'RATE_LIMITED'; end if;
 select * into c from public.connections where id=p_connection_id;
 if not public.can_access_connection(c.id,true) then raise exception 'NOT_FOUND'; end if;
 perform 1 from public.accounts where id in(c.user_low,c.user_high) order by id for update;
 select * into c from public.connections where id=p_connection_id for update;
 if not public.can_access_connection(c.id,true) then raise exception 'NOT_FOUND'; end if;
 if c.state='qualified' then return public.get_connection(c.id); end if;
 if p_confirmed and not public.internal_reciprocal_participation(c.id) then raise exception 'PARTICIPATION_REQUIRED'; end if;
 insert into public.qualification_confirmations(connection_id,user_id,confirmed) values(c.id,auth.uid(),p_confirmed)
 on conflict(connection_id,user_id) do update set confirmed=excluded.confirmed,created_at=now();
 if (select count(*) from public.qualification_confirmations where connection_id=c.id and confirmed)=2 then
  -- After release, BOTH explicit confirmations may reserve a fresh generation.
  -- The sorted account locks above protect balances/capacity in this transaction.
  if (select count(*) from public.credit_reservations where connection_id=c.id and status='released')=2 then
   if (select count(*) from public.connections where (user_low=c.user_low or user_high=c.user_low) and state in ('reserved','qualified'))>2
     or (select count(*) from public.connections where (user_low=c.user_high or user_high=c.user_high) and state in ('reserved','qualified'))>2
     then raise exception 'CAPACITY_FULL'; end if;
   perform public.internal_reserve(c.user_low,c.id);
   perform public.internal_reserve(c.user_high,c.id);
  end if;
  if (select count(*) from public.credit_reservations where connection_id=c.id and status='reserved')<>2 then raise exception 'NO_CREDITS'; end if;
  for r in select * from public.credit_reservations where connection_id=c.id and status='reserved' order by user_id for update loop
   insert into public.credit_entries(user_id,membership_id,connection_id,event_key,kind,available_delta,reserved_delta,consumed_delta)
   values(r.user_id,r.membership_id,c.id,'consume:'||r.id||':'||r.generation,'consume',0,-1,1) on conflict(event_key) do nothing;
   update public.credit_reservations set status='consumed' where id=r.id;
  end loop;
  update public.connections set state='qualified',state_version=state_version+1 where id=c.id;
 end if;
 return public.get_connection(c.id);
end $$;
revoke all on function public.qualify_connection(uuid,boolean) from public;
grant execute on function public.qualify_connection(uuid,boolean) to authenticated;

create function public.close_connection(p_connection_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.connections;
begin
 if not public.check_rate_limit('connections:close',20) then raise exception 'RATE_LIMITED'; end if;
 if not public.internal_account_active(auth.uid()) then raise exception 'NOT_FOUND'; end if;
 select * into c from public.connections where id=p_connection_id;
 if c.id is null or auth.uid() not in(c.user_low,c.user_high) then raise exception 'NOT_FOUND'; end if;
 perform 1 from public.accounts where id in(c.user_low,c.user_high) order by id for update;
 select * into c from public.connections where id=p_connection_id for update;
 if c.state in ('reserved','qualified') then
  update public.connections set state='closed',closed_at=now(),state_version=state_version+1 where id=c.id;
  perform public.internal_release(c.id);
 end if;
 return '{"closed":true}'::jsonb;
end $$;
revoke all on function public.close_connection(uuid) from public;
grant execute on function public.close_connection(uuid) to authenticated;

create function public.set_discovery_mode(p_state text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); old_state text;
begin
 if not public.check_rate_limit('connections:mode',20) then raise exception 'RATE_LIMITED'; end if;
 if p_state not in ('active','paused','exited') then raise exception 'STALE_STATE'; end if;
 select discovery_state into old_state from public.accounts where id=u and status='active' for update;
 if not found then raise exception 'NOT_FOUND'; end if;
 if p_state='active' and not exists(select 1 from public.memberships where user_id=u and status in ('active','paused','exited')) then raise exception 'NOT_ACTIVATED'; end if;
 if p_state<>'active' then
  update public.memberships set active_seconds=active_seconds+coalesce(extract(epoch from now()-clock_started_at)::bigint,0),
  clock_started_at=null,status=case when p_state='exited' then 'exited' else 'paused' end
  where user_id=u and status='active';
 else
  update public.memberships set clock_started_at=now(),status='active' where user_id=u and status in ('paused','exited');
 end if;
 update public.accounts set discovery_state=p_state,last_active=now() where id=u;
 return jsonb_build_object('state',p_state);
end $$;
revoke all on function public.set_discovery_mode(text) from public;
grant execute on function public.set_discovery_mode(text) to authenticated;

create function public.record_outcome(p_category text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not public.check_rate_limit('connections:outcome',10) then raise exception 'RATE_LIMITED'; end if;
 if not public.internal_account_active(auth.uid()) then raise exception 'NOT_FOUND'; end if;
 insert into public.outcomes(user_id,category) values(auth.uid(),p_category);
 return '{"saved":true}'::jsonb;
end $$;
revoke all on function public.record_outcome(text) from public;
grant execute on function public.record_outcome(text) to authenticated;

create function public.reconcile_reservations()
returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.connections; n integer:=0; lock_ids uuid[]; m public.memberships; balance integer; last_entry uuid;
begin
 if not public.check_rate_limit('membership:reconcile',10) then raise exception 'RATE_LIMITED'; end if;
 if not public.internal_account_active(auth.uid()) then raise exception 'NOT_FOUND'; end if;
 select array_agg(distinct participant) into lock_ids from (
  select cn.user_low,cn.user_high from public.connections cn
  where auth.uid() in(cn.user_low,cn.user_high) and exists(
   select 1 from public.credit_reservations r where r.connection_id=cn.id and r.status='reserved' and r.expires_at<now())
  order by cn.created_at limit 10
 ) pairs cross join lateral unnest(array[pairs.user_low,pairs.user_high]) participant;
 perform 1 from public.accounts where id=any(coalesce(lock_ids,array[auth.uid()])) order by id for update;
 -- Explicit bounded POST, locks follow the same account -> connection ordering.
 for c in select cn.* from public.connections cn where auth.uid() in(cn.user_low,cn.user_high)
  and exists(select 1 from public.credit_reservations r where r.connection_id=cn.id and r.status='reserved' and r.expires_at<now())
  order by cn.created_at limit 10 loop
  perform 1 from public.accounts where id in(c.user_low,c.user_high) order by id for update;
  perform 1 from public.connections where id=c.id for update;
  if exists(select 1 from public.credit_reservations r where r.connection_id=c.id and r.status='reserved' and not r.extended)
   and (select count(distinct sender_id) from public.messages where connection_id=c.id and deleted_at is null and created_at>now()-interval '7 days')=2 then
   update public.credit_reservations set expires_at=now()+interval '7 days',extended=true
   where connection_id=c.id and status='reserved';
  else
   perform public.internal_release(c.id);
  end if;
  n:=n+1;
 end loop;
 -- Historical grants remain auditable; unspent expired lot credits get an explicit
 -- append-only expiry event, including any later release back into an expired lot.
 for m in select * from public.memberships where user_id=auth.uid()
  and (status='expired' or (status='active' and active_seconds+
   coalesce(extract(epoch from now()-clock_started_at),0)>=active_days*86400))
  order by created_at limit 20 for update loop
  select coalesce(sum(available_delta),0)::integer into balance from public.credit_entries where membership_id=m.id;
  if balance>0 then
   select id into last_entry from public.credit_entries where membership_id=m.id order by created_at desc,id desc limit 1;
   insert into public.credit_entries(user_id,membership_id,event_key,kind,available_delta,reserved_delta,consumed_delta)
   values(m.user_id,m.id,'expire:'||m.id||':'||last_entry,'expire',-balance,0,0) on conflict(event_key) do nothing;
  end if;
  update public.memberships set status='expired',clock_started_at=null,
   active_seconds=greatest(active_seconds,active_days::bigint*86400) where id=m.id;
 end loop;
 return jsonb_build_object('reconciled',n);
end $$;
revoke all on function public.reconcile_reservations() from public;
grant execute on function public.reconcile_reservations() to authenticated;
