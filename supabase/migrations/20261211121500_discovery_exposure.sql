-- Evaluation-scale allocation lock, separate from pair-account locks. Serializes
-- only creation of new batches so concurrent viewers cannot exceed recipient caps.
create table public.matching_allocation_config (
 id boolean primary key default true check(id),
 recipient_weekly_cap integer not null default 20 check(recipient_weekly_cap between 5 and 1000)
);
insert into public.matching_allocation_config(id) values(true);
alter table public.matching_allocation_config enable row level security;
revoke all on public.matching_allocation_config from public,anon,authenticated;

create or replace function public.refresh_discovery()
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); batch uuid; pv integer; last_batch timestamptz; exposure_cap integer;
begin
 if not public.check_rate_limit('matching:refresh',10) then raise exception 'RATE_LIMITED'; end if;
 -- No function taking the pair-account locks waits on this configuration row.
 select recipient_weekly_cap into exposure_cap from public.matching_allocation_config where id for update;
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
   select s.*, (select count(*) from public.recommendations e
     where e.candidate_id=s.candidate_id and e.created_at>now()-interval '7 days') as exposures
   from public.matching_scores s join public.accounts b on b.id=s.candidate_id
   where s.user_id=u and s.profile_version=pv and s.candidate_version=b.profile_version
   and s.model_version=public.matching_model_version()
   and s.expires_at>now() and s.eligible and s.directional_a>=0.55 and s.directional_b>=0.55
   and s.mutual>=0.65 and s.coverage>=0.5 and public.internal_pair_eligible(u,b.id,true)
 ), selected as (
   select * from eligible where exposures<exposure_cap
   order by rank_score desc,exposures,candidate_id limit 5
 )
 insert into public.recommendations(batch_id,user_id,candidate_id,rank,profile_versions,explanation,scores,model_version)
 select batch,u,s.candidate_id,row_number() over(order by s.rank_score desc,s.exposures,s.candidate_id),
   jsonb_build_object('viewer',s.profile_version,'candidate',s.candidate_version),s.explanation,
   jsonb_build_object('mutual',s.mutual,'coverage',s.coverage,'feasibility',s.feasibility),public.matching_model_version()
 from selected s;
 return public.get_discovery();
end $$;
