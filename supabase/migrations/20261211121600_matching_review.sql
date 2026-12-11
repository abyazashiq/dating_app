-- Corrected distance/explicit-empty-acceptance semantics invalidate even v3
-- decisions. All authorization helpers reference this single current version.
create or replace function public.matching_model_version()
returns text language sql immutable set search_path='' as $$ select 'mutual-v4'::text $$;
alter table public.matching_scores alter column model_version set default 'mutual-v4';
alter table public.recommendations alter column model_version set default 'mutual-v4';

-- Allocation and prepayment must use the same exposure/pending-interest rule.
-- Repeated presentation to one viewer counts as one reach, not multiple people.
create function public.internal_candidate_allocatable(p_viewer uuid,p_candidate uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select not exists(
   select 1 from public.interests i join public.recommendations r on r.id=i.recommendation_id
   join public.accounts a on a.id=i.user_id join public.accounts b on b.id=i.target_id
   where i.user_id=p_viewer and i.target_id=p_candidate and i.status='pending'
   and r.status='interested' and r.expires_at>now() and r.model_version=public.matching_model_version()
   and (r.profile_versions->>'viewer')::integer=a.profile_version
   and (r.profile_versions->>'candidate')::integer=b.profile_version
 ) and (
   (select count(distinct r.user_id) from public.recommendations r
     where r.candidate_id=p_candidate and r.created_at>now()-interval '7 days') <
     (select recipient_weekly_cap from public.matching_allocation_config where id)
   or exists(select 1 from public.recommendations r where r.user_id=p_viewer and r.candidate_id=p_candidate
     and r.created_at>now()-interval '7 days')
 );
$$;
revoke all on function public.internal_candidate_allocatable(uuid,uuid) from public,anon,authenticated;

create or replace function public.internal_supply(p_user_id uuid)
returns integer language sql stable security definer set search_path='' as $$
 select count(*)::integer from public.matching_scores s
 join public.accounts a on a.id=s.user_id join public.accounts b on b.id=s.candidate_id
 where s.user_id=p_user_id and s.expires_at>now() and s.profile_version=a.profile_version
 and s.model_version=public.matching_model_version()
 and s.candidate_version=b.profile_version and s.eligible
 and s.directional_a>=0.55 and s.directional_b>=0.55 and s.mutual>=0.65 and s.coverage>=0.50
 and public.internal_pair_eligible(s.user_id,s.candidate_id,false)
 and public.internal_candidate_allocatable(s.user_id,s.candidate_id);
$$;

create or replace function public.refresh_discovery()
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); batch uuid; pv integer; last_batch timestamptz;
begin
 if not public.check_rate_limit('matching:refresh',10) then raise exception 'RATE_LIMITED'; end if;
 perform 1 from public.matching_allocation_config where id for update;
 perform 1 from public.accounts where id=u and status='active' for update;
 if not found then raise exception 'NOT_FOUND'; end if;
 if not public.internal_active_membership(u) then raise exception 'NOT_ACTIVATED'; end if;
 if not public.internal_ready(u) then raise exception 'NOT_READY'; end if;
 if jsonb_array_length(public.get_discovery())>0 then return public.get_discovery(); end if;
 select max(created_at) into last_batch from public.recommendation_batches where user_id=u;
 if last_batch>now()-interval '30 seconds' then return '[]'::jsonb; end if;
 select profile_version into pv from public.accounts where id=u;
 insert into public.recommendation_batches(user_id,profile_version) values(u,pv) returning id into batch;
 with eligible as (
   select s.*, (select count(distinct e.user_id) from public.recommendations e
     where e.candidate_id=s.candidate_id and e.created_at>now()-interval '7 days') as exposures
   from public.matching_scores s join public.accounts b on b.id=s.candidate_id
   where s.user_id=u and s.profile_version=pv and s.candidate_version=b.profile_version
   and s.model_version=public.matching_model_version()
   and s.expires_at>now() and s.eligible and s.directional_a>=0.55 and s.directional_b>=0.55
   and s.mutual>=0.65 and s.coverage>=0.5 and public.internal_pair_eligible(u,b.id,true)
   and public.internal_candidate_allocatable(u,b.id)
 ), selected as (
   select * from eligible order by rank_score desc,exposures,candidate_id limit 5
 )
 insert into public.recommendations(batch_id,user_id,candidate_id,rank,profile_versions,explanation,scores,model_version)
 select batch,u,s.candidate_id,row_number() over(order by s.rank_score desc,s.exposures,s.candidate_id),
   jsonb_build_object('viewer',s.profile_version,'candidate',s.candidate_version),s.explanation,
   jsonb_build_object('mutual',s.mutual,'coverage',s.coverage,'feasibility',s.feasibility),public.matching_model_version()
 from selected s;
 return public.get_discovery();
end $$;

-- A known media ID must not outlive the matching model's authorization decision.
create or replace function public.can_view_profile_media(p_owner_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(
   select 1 from public.accounts viewer join public.accounts owner on owner.id=p_owner_id
   where viewer.id=auth.uid() and viewer.status='active' and owner.status='active'
   and viewer.mode='evaluation' and owner.mode=viewer.mode
   and viewer.cohort='evaluation' and owner.cohort=viewer.cohort
   and (
    viewer.id=owner.id or (
     viewer.role='member' and owner.role='member'
     and not exists(select 1 from public.blocks b where
      (b.blocker_id=viewer.id and b.blocked_id=owner.id) or
      (b.blocker_id=owner.id and b.blocked_id=viewer.id))
     and not exists(select 1 from public.trust_restrictions t where t.user_id in(viewer.id,owner.id))
     and (
      exists(select 1 from public.connections c
       join public.connection_members vm on vm.connection_id=c.id and vm.user_id=viewer.id
       join public.connection_members om on om.connection_id=c.id and om.user_id=owner.id
       where c.user_low=least(viewer.id,owner.id) and c.user_high=greatest(viewer.id,owner.id)
       and c.cohort=viewer.cohort and c.state in ('reserved','qualified')
       and public.can_access_connection(c.id,true))
      or (
       public.internal_active_membership(viewer.id)
       and public.internal_pair_eligible(viewer.id,owner.id,true)
       and exists(select 1 from public.recommendations r
        where r.user_id=viewer.id and r.candidate_id=owner.id
        and r.status in ('open','interested') and r.expires_at>now()
        and r.model_version=public.matching_model_version()
        and (r.profile_versions->>'viewer')::integer=viewer.profile_version
        and (r.profile_versions->>'candidate')::integer=owner.profile_version)
      )
     )
    )
   )
 );
$$;
