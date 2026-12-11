-- Sharing a position for safe matching is not permission to publish a profile.
-- One explicit publish switch authorizes only the allowlisted, shareable positions
-- shown in the owner's preview. No evidence, notes, boundaries or raw history.
alter table public.member_profiles add column story_published boolean not null default false;

create function public.internal_public_story(p_owner uuid,p_preview boolean default false)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('topic',d.label,'position',s.state->'value') order by d.id),'[]'::jsonb)
 from (values
   ('life.leisure.interest_set','Interests'),
   ('life.leisure.creative_interest','Creative time'),
   ('life.leisure.outdoor_interest','Time outdoors'),
   ('life.routine.weekend_pattern','Weekends'),
   ('social.energy.hosting_preference','Hosting'),
   ('interact.communication.communication_medium','Keeping in touch')
 ) d(id,label)
 join public.feature_states s on s.feature_id=d.id and s.user_id=p_owner
 join public.member_profiles p on p.user_id=p_owner and (p.story_published or p_preview)
 where s.state->>'visibility'='shareable' and s.state->>'confirmed'='true'
 and coalesce((s.state->>'conflict')::boolean,false)=false
 and case jsonb_typeof(s.state->'value')
   when 'string' then length(s.state->>'value') between 1 and 200
   when 'array' then (jsonb_array_length(s.state->'value') between 1 and 12
     and not exists(select 1 from jsonb_array_elements(s.state->'value') v
       where jsonb_typeof(v)<>'string' or length(v#>>'{}') not between 1 and 200))
   else false end;
$$;
revoke all on function public.internal_public_story(uuid,boolean) from public,anon,authenticated;

create function public.get_own_profile_preview()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid(); result jsonb;
begin
 if not public.account_is_active() then raise exception 'NOT_FOUND'; end if;
 select jsonb_build_object(
   'display_name',p.display_name,'age',extract(year from age(a.dob))::integer,
   'city',p.city_id,'bio',p.bio,'avatar_seed',p.avatar_seed,'fictional',true,
   'avatar_media_id',(select m.id from public.media m where m.user_id=u and m.deleted_at is null order by m.created_at desc,m.id limit 1),
   'storyPublished',p.story_published,'sharedStory',public.internal_public_story(u),
   'availableStory',public.internal_public_story(u,true),
   'profileVersion',a.profile_version
 ) into result from public.member_profiles p join public.accounts a on a.id=p.user_id where p.user_id=u;
 if result is null then raise exception 'NOT_FOUND'; end if;
 return result;
end $$;
revoke all on function public.get_own_profile_preview() from public,anon;
grant execute on function public.get_own_profile_preview() to authenticated;

create function public.set_public_story(p_published boolean,p_version integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); v integer;
begin
 if not public.account_is_active() then raise exception 'NOT_FOUND'; end if;
 if not public.check_rate_limit('identity:profile',20) then raise exception 'RATE_LIMITED'; end if;
 select profile_version into v from public.accounts where id=u for update;
 if v<>p_version then raise exception 'STALE_STATE'; end if;
 update public.member_profiles set story_published=p_published where user_id=u;
 if not found then raise exception 'NOT_FOUND'; end if;
 update public.accounts set profile_version=profile_version+1,updated_at=now() where id=u;
 return public.get_own_profile_preview();
end $$;
revoke all on function public.set_public_story(boolean,integer) from public,anon;
grant execute on function public.set_public_story(boolean,integer) to authenticated;

-- Extend the authorized projection, not a new public profile endpoint.
create or replace function public.get_discovery()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid(); result jsonb;
begin
 if not public.internal_active_membership(u) then raise exception 'NOT_ACTIVATED'; end if;
 select coalesce(jsonb_agg(jsonb_build_object(
   'id',r.id,'display_name',p.display_name,'age',extract(year from age(a.dob)),
   'city',p.city_id,'bio',p.bio,'avatar_seed',p.avatar_seed,
   'avatar_media_id',(select m.id from public.media m where m.user_id=a.id and m.deleted_at is null order by m.created_at desc,m.id limit 1),
   'sharedStory',public.internal_public_story(a.id),
   'explanation',r.explanation,'label',case when (r.scores->>'mutual')::double precision>=0.8 then 'Strong alignment' else 'Worth exploring' end,
   'fictional',true) order by r.rank),'[]'::jsonb) into result
 from public.recommendations r join public.accounts a on a.id=r.candidate_id
 join public.member_profiles p on p.user_id=a.id join public.accounts viewer on viewer.id=u
 where r.user_id=u and r.status='open' and r.expires_at>now() and r.model_version=public.matching_model_version()
 and (r.profile_versions->>'viewer')::integer=viewer.profile_version
 and (r.profile_versions->>'candidate')::integer=a.profile_version
 and public.internal_pair_eligible(u,a.id,true);
 return result;
end $$;
