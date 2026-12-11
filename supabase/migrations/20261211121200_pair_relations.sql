-- W09 additive replacement of the city/intention adapter. No historical edits.
-- Reviewed scalar labels and bounded leisure/availability sets only.
-- Nothing reads notes, evidence, acceptance, motivation, scores or sensitive features.
create function public.internal_game_position_values(p_value jsonb,p_allowed text[],p_allow_set boolean)
returns text[] language plpgsql immutable set search_path='' as $$
declare result text[]; item jsonb;
begin
 if jsonb_typeof(p_value)='string' then
  result:=array[p_value #>> '{}'];
 elsif p_allow_set and jsonb_typeof(p_value)='array' then
  if jsonb_array_length(p_value)<1 or jsonb_array_length(p_value)>cardinality(p_allowed) then return null; end if;
  result:='{}';
  for item in select value from jsonb_array_elements(p_value) loop
   if jsonb_typeof(item)<>'string' then return null; end if;
   result:=array_append(result,item #>> '{}');
  end loop;
 else return null;
 end if;
 if not result <@ p_allowed or cardinality(result)<>(select count(distinct v) from unnest(result) v) then return null; end if;
 return result;
end $$;
revoke all on function public.internal_game_position_values(jsonb,text[],boolean) from public,anon,authenticated;

create function public.internal_game_pair_relations(p_game_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare s public.game_sessions; result jsonb;
begin
 select * into s from public.game_sessions where id=p_game_id;
 if s.id is null or not public.can_access_connection(s.connection_id,true) then raise exception 'NOT_FOUND'; end if;
 if (select count(*) from public.game_participants where session_id=s.id and consent and public_topics_consent)<>2 then
  return '[{"ruleId":"fallback","topicId":"everyday","kind":"unknown"}]'::jsonb;
 end if;
 with rules(feature_id,topic,allowed,allow_set) as (values
  ('life.leisure.interest_set','creative_exchange',array['Arts and making','Sports and movement','Books and ideas','Food and exploring'],true),
  ('life.routine.planning_style','flexible_plans',array['Plan in advance','Have one anchor and leave room','Decide on the day','Keep it largely unplanned'],false),
  ('practical.time.meeting_availability','shared_time',array['Weekday evenings','Weekends','Daytime on flexible days'],true)
 ), positions as (
  select rules.*, public.internal_game_position_values(a.state->'value',rules.allowed,rules.allow_set) av,
   public.internal_game_position_values(b.state->'value',rules.allowed,rules.allow_set) bv
  from rules join public.connections c on c.id=s.connection_id
  join public.feature_states a on a.user_id=c.user_low and a.feature_id=rules.feature_id
  join public.feature_states b on b.user_id=c.user_high and b.feature_id=rules.feature_id
  where a.state->>'visibility'='shareable' and b.state->>'visibility'='shareable'
   and a.state->'confirmed'='true'::jsonb and b.state->'confirmed'='true'::jsonb
   and a.state->>'source' in ('confirmed','corrected') and b.state->>'source' in ('confirmed','corrected')
   and a.state->'conflict'='false'::jsonb and b.state->'conflict'='false'::jsonb
   and (a.state->'context'->'suppressed') is distinct from 'true'::jsonb
   and (b.state->'context'->'suppressed') is distinct from 'true'::jsonb
 ), relations as (
  select *,case
   when feature_id='practical.time.meeting_availability' then case when av && bv then 'practical' end
   when av && bv then 'common_ground'
   when feature_id='life.leisure.interest_set' then 'complementary_interests'
   -- Only a neutral fictional planning experiment, NOT inferred mutual acceptance.
   when av[1] in ('Plan in advance','Have one anchor and leave room')
    and bv[1] in ('Plan in advance','Have one anchor and leave room') then 'manageable_difference'
   end kind from positions where av is not null and bv is not null
 )
 select jsonb_agg(jsonb_build_object('ruleId',feature_id,'topicId',topic,'kind',kind) order by feature_id)
 into result from relations where kind is not null;
 return coalesce(result,'[{"ruleId":"fallback","topicId":"everyday","kind":"unknown"}]'::jsonb);
end $$;
revoke all on function public.internal_game_pair_relations(uuid) from public,anon,authenticated;

-- Server-only authorization provenance, never included in session or round payloads.
create table public.game_relation_authorizations (
 session_id uuid primary key references public.game_sessions(id) on delete cascade,
 relations jsonb not null
);
alter table public.game_relation_authorizations enable row level security;
revoke all on public.game_relation_authorizations from public,anon,authenticated;

create or replace function public.internal_game_public_topics(p_game_id uuid)
returns text[] language sql stable security definer set search_path='' as $$
 select coalesce(array_agg(e->>'topicId' order by e->>'ruleId') filter(where e->>'kind'<>'unknown'),'{}')
 from jsonb_array_elements(public.internal_game_pair_relations(p_game_id)) e
$$;
revoke all on function public.internal_game_public_topics(uuid) from public,anon,authenticated;

update public.game_templates set version=version+1,topic_ids=array['creative_exchange'],
 relation_kinds=array['common_ground','complementary_interests']
 where id in ('new-swap','new-two','story-skill','mind-surprise');
update public.game_templates set version=version+1,topic_ids=array['flexible_plans'],
 relation_kinds=array['common_ground','manageable_difference']
 where id in ('mind-window','perspectives-host','perspectives-route');
update public.game_templates set version=version+1,topic_ids=array['shared_time'],relation_kinds=array['practical']
 where id in ('mind-sound','life-week');

create or replace function public.internal_game_bundle(p_game_id uuid)
returns void language plpgsql security definer set search_path='' as $$
declare s public.game_sessions; c public.connections; graph jsonb; t record; n integer:=0;
begin
 select * into s from public.game_sessions where id=p_game_id;
 select * into c from public.connections where id=s.connection_id;
 graph:=public.internal_game_pair_relations(s.id);
 insert into public.game_relation_authorizations values(s.id,graph);
 update public.game_sessions set bundle_version=2,personalization_source=case when graph->0->>'kind'='unknown'
  then 'generic_pair_seed' else 'mutually_shared_positions' end where id=s.id;
 for t in select gt.* from public.game_templates gt where gt.mechanic=s.mechanic
 order by case when s.mechanic='adventure' then case gt.id when 'adventure-weekend' then 0 when 'adventure-weather' then 1 else 2 end else 0 end,
 exists(select 1 from jsonb_array_elements(graph) e
  where e->>'kind'<>'unknown' and e->>'topicId'=any(gt.topic_ids) and e->>'kind'=any(gt.relation_kinds)) desc,
 (select count(*) from public.game_rounds r join public.game_sessions old_s on old_s.id=r.session_id
  join public.connections old on old.id=old_s.connection_id where r.template_id=gt.id
  and (c.user_low in(old.user_low,old.user_high) or c.user_high in(old.user_low,old.user_high))),
 md5(c.id::text||gt.id) limit 3 loop
  n:=n+1;
  insert into public.game_rounds(session_id,ordinal,template_id,snapshot) values(s.id,n,t.id,to_jsonb(t));
 end loop;
end $$;
revoke all on function public.internal_game_bundle(uuid) from public,anon,authenticated;

-- Called on EVERY RPC/REST read, including completed/revealed history. Extra newly
-- shared relations do not invalidate a bundle, but losing any authorizing edge does.
-- Legacy public-field bundles have no safe provenance and are suppressed as well.
create function public.game_snapshot_authorized(p_game_id uuid)
returns boolean language plpgsql stable security definer set search_path='' as $$
declare s public.game_sessions; saved jsonb;
begin
 select * into s from public.game_sessions where id=p_game_id;
 if s.id is null or not public.can_access_connection(s.connection_id,true) then return false; end if;
 if s.personalization_source='generic_pair_seed' then return true; end if;
 if s.personalization_source<>'mutually_shared_positions' then return false; end if;
 select relations into saved from public.game_relation_authorizations where session_id=s.id;
 return saved is not null and public.internal_game_pair_relations(s.id) @> saved;
end $$;
revoke all on function public.game_snapshot_authorized(uuid) from public,anon;
grant execute on function public.game_snapshot_authorized(uuid) to authenticated;

-- Restrictive policies also cover old permissive RLS policies and all nested
-- answer/reflection/continuation paths: a closed round alone would leak its prompt.
create policy game_sessions_safe on public.game_sessions as restrictive for select to authenticated
 using(public.game_snapshot_authorized(id));
create policy game_participants_safe on public.game_participants as restrictive for select to authenticated
 using(public.game_snapshot_authorized(session_id));
create policy game_rounds_safe on public.game_rounds as restrictive for select to authenticated
 using(public.game_snapshot_authorized(session_id));
create policy game_answers_safe on public.game_answers as restrictive for select to authenticated
 using(exists(select 1 from public.game_rounds r where r.id=round_id and public.game_snapshot_authorized(r.session_id)));
create policy game_reflections_safe on public.game_reflections as restrictive for select to authenticated
 using(exists(select 1 from public.game_rounds r where r.id=round_id and public.game_snapshot_authorized(r.session_id)));
create policy game_continuations_safe on public.game_continuations as restrictive for select to authenticated
 using(exists(select 1 from public.game_rounds r where r.id=round_id and public.game_snapshot_authorized(r.session_id)));

-- Clone the existing implementation, then replace the PUBLIC entry point in place.
-- Keeping its OID means already-prepared callers cannot retain a legacy bypass.
-- Profile versions advance under the assessment account lock; session versions
-- advance on every join/permission withdrawal. These independent monotone axes let
-- clients reject an old authorized payload even when gameplay state_version ties.
create function public.internal_game_authorization_revision(p_game_id uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('profile_low',a.profile_version,'profile_high',b.profile_version,'permission',s.state_version)
 from public.game_sessions s join public.connections c on c.id=s.connection_id
 join public.accounts a on a.id=c.user_low join public.accounts b on b.id=c.user_high
 where s.id=p_game_id
$$;
revoke all on function public.internal_game_authorization_revision(uuid) from public,anon,authenticated;

do $migration$ begin
 execute replace(pg_get_functiondef('public.get_game(uuid)'::regprocedure),
  'FUNCTION public.get_game(', 'FUNCTION public.internal_game_snapshot_v1(');
end $migration$;
revoke all on function public.internal_game_snapshot_v1(uuid) from public,anon,authenticated;
create or replace function public.get_game(p_game_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 result:=public.internal_game_snapshot_v1(p_game_id)||jsonb_build_object(
  'authorization_revision',public.internal_game_authorization_revision(p_game_id));
 if not public.game_snapshot_authorized(p_game_id) then
  -- Do not send historical scene, branch, choice, reflection, or source clues.
  result:=result||jsonb_build_object('stage','closed','personalization_source','generic_pair_seed','rounds','[]'::jsonb);
 end if;
 return result;
end $$;
revoke all on function public.get_game(uuid) from public,anon;
grant execute on function public.get_game(uuid) to authenticated;

create or replace function public.list_games(p_connection_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.can_access_connection(p_connection_id,true) then raise exception 'NOT_FOUND'; end if;
 return (select coalesce(jsonb_agg(to_jsonb(s)||jsonb_build_object(
  'authorization_revision',public.internal_game_authorization_revision(s.id))||case when public.game_snapshot_authorized(s.id) then '{}'::jsonb
  else '{"stage":"closed","personalization_source":"generic_pair_seed"}'::jsonb end order by s.created_at desc),'[]'::jsonb)
  from public.game_sessions s where s.connection_id=p_connection_id);
end $$;

do $migration$ begin
 execute replace(pg_get_functiondef('public.game_action(uuid,text,integer,uuid,jsonb)'::regprocedure),
  'FUNCTION public.game_action(', 'FUNCTION public.internal_game_action_v1(');
end $migration$;
revoke all on function public.internal_game_action_v1(uuid,text,integer,uuid,jsonb) from public,anon,authenticated;
create or replace function public.game_action(p_game_id uuid,p_action text,p_version integer,p_request_id uuid,p_payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.game_sessions; c public.connections; prev jsonb;
begin
 select * into s from public.game_sessions where id=p_game_id;
 select * into c from public.connections where id=s.connection_id;
 if c.id is null then raise exception 'NOT_FOUND'; end if;
 perform 1 from public.accounts where id in(c.user_low,c.user_high) order by id for update;
 perform 1 from public.connections where id=c.id for update;
 if not public.can_access_connection(c.id,true) then raise exception 'NOT_FOUND'; end if;
 select * into s from public.game_sessions where id=p_game_id for update;
 if p_action='withdraw_personalization' then
  if not public.check_rate_limit('games:mutate',60) then raise exception 'RATE_LIMITED'; end if;
  select payload into prev from public.game_requests where session_id=s.id and user_id=auth.uid() and request_id=p_request_id;
  if found then
   if prev<>jsonb_build_object('action',p_action,'payload',p_payload) then raise exception 'STALE_STATE'; end if;
   return public.get_game(s.id);
  end if;
  if p_request_id is null or p_version is distinct from s.state_version then raise exception 'STALE_STATE'; end if;
  update public.game_participants set public_topics_consent=false where session_id=s.id and user_id=auth.uid();
  update public.game_sessions set stage='closed',state_version=state_version+1 where id=s.id;
  update public.game_rounds set state='closed',version=version+1 where session_id=s.id and state='open';
  insert into public.game_requests values(s.id,auth.uid(),p_request_id,jsonb_build_object('action',p_action,'payload',p_payload));
  return public.get_game(s.id);
 end if;
 if not public.game_snapshot_authorized(s.id) then
  if not public.check_rate_limit('games:mutate',60) then raise exception 'RATE_LIMITED'; end if;
  select payload into prev from public.game_requests where session_id=s.id and user_id=auth.uid() and request_id=p_request_id;
  if found then
   if prev<>jsonb_build_object('action',p_action,'payload',p_payload) then raise exception 'STALE_STATE'; end if;
   return public.get_game(s.id);
  end if;
  if p_request_id is null or p_version is distinct from s.state_version then raise exception 'STALE_STATE'; end if;
  if s.stage in ('active','invited') then
   update public.game_sessions set stage='closed',state_version=state_version+1 where id=s.id;
   update public.game_rounds set state='closed',version=version+1 where session_id=s.id and state='open';
  end if;
  insert into public.game_requests values(s.id,auth.uid(),p_request_id,jsonb_build_object('action',p_action,'payload',p_payload));
  return public.get_game(s.id);
 end if;
 return public.internal_game_action_v1(p_game_id,p_action,p_version,p_request_id,p_payload);
end $$;
revoke all on function public.game_action(uuid,text,integer,uuid,jsonb) from public,anon;
grant execute on function public.game_action(uuid,text,integer,uuid,jsonb) to authenticated;
