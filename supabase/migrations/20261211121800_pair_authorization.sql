-- Forward-only W09 typed-set and client authorization fence.
-- 121200 remains immutable. Reuse its snapshot/action clones, tables and policies.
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

-- Exact reviewed scalar labels or bounded unique leisure/availability sets.
-- No private attributes, sensitive features, raw text or inferred motivation.
create or replace function public.internal_game_pair_relations(p_game_id uuid)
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
   -- A neutral fictional planning experiment, NOT inferred mutual acceptance.
   when av[1] in ('Plan in advance','Have one anchor and leave room')
    and bv[1] in ('Plan in advance','Have one anchor and leave room') then 'manageable_difference'
   end kind from positions where av is not null and bv is not null
 )
 select jsonb_agg(jsonb_build_object('ruleId',feature_id,'topicId',topic,'kind',kind) order by feature_id)
 into result from relations where kind is not null;
 return coalesce(result,'[{"ruleId":"fallback","topicId":"everyday","kind":"unknown"}]'::jsonb);
end $$;
revoke all on function public.internal_game_pair_relations(uuid) from public,anon,authenticated;

-- Profile versions advance under the assessment account lock; session versions
-- advance on join/permission withdrawal. The vector detects profile sharing
-- changes even when gameplay state_version remains unchanged.
create function public.internal_game_authorization_revision(p_game_id uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('profile_low',a.profile_version,'profile_high',b.profile_version,'permission',s.state_version)
 from public.game_sessions s join public.connections c on c.id=s.connection_id
 join public.accounts a on a.id=c.user_low join public.accounts b on b.id=c.user_high
 where s.id=p_game_id
$$;
revoke all on function public.internal_game_authorization_revision(uuid) from public,anon,authenticated;

create or replace function public.get_game(p_game_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 result:=public.internal_game_snapshot_v1(p_game_id)||jsonb_build_object(
  'authorization_revision',public.internal_game_authorization_revision(p_game_id));
 if not public.game_snapshot_authorized(p_game_id) then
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
revoke all on function public.list_games(uuid) from public,anon;
grant execute on function public.list_games(uuid) to authenticated;
