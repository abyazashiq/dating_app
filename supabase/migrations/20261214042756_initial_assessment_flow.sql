-- Owner-approved initial assessment: 5 distinct active answers in each A-H area.
-- Counts come from saved response/question definitions, never inferred states.
create function public.internal_initial_area_counts(p_user_id uuid)
returns table(domain text, answered integer)
language sql stable security definer set search_path='' as $$
  with responses as (
    select distinct r->>'questionId' as question_id, f.definition->>'domain' as domain
    from public.assessment_sessions s
    cross join lateral jsonb_array_elements(s.snapshot->'responses') r
    join public.assessment_question_definitions q
      on q.question_id=r->>'questionId' and q.version=(r->>'questionVersion')::integer
    cross join lateral (
      select d.definition from public.assessment_feature_definitions d
      where d.feature_id=q.definition->'featureIds'->>0 order by d.version desc limit 1
    ) f
    where s.user_id=p_user_id and r->>'status'='answered' and r->>'active'='true'
      and q.definition->>'sensitivity'<>'restricted'
      and not exists(select 1 from jsonb_array_elements(q.definition->'prerequisites') p
        where p->>'type'='consent_active')
  )
  select areas.domain,count(distinct responses.question_id)::integer
  from (values ('A'),('B'),('C'),('D'),('E'),('F'),('G'),('H')) areas(domain)
  left join responses on responses.domain=areas.domain group by areas.domain;
$$;
revoke all on function public.internal_initial_area_counts(uuid) from public,anon,authenticated;

create or replace function public.internal_ready(p_user_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.matching_readiness r join public.accounts a on a.id=r.user_id
    where r.user_id=p_user_id and r.ready and r.profile_version=a.profile_version)
    and not exists(select 1 from public.internal_initial_area_counts(p_user_id) where answered<5);
$$;
revoke all on function public.internal_ready(uuid) from public,anon,authenticated;

-- Existing activated members retain refinement access even after spending their
-- credits/pausing. Revoked membership never unlocks new questions.
create or replace function public.read_own_assessment_snapshot()
returns jsonb language sql stable security invoker set search_path=public,pg_temp as $$
  select jsonb_build_object(
    'userId',a.id,
    'snapshot',coalesce(s.snapshot,'{"revision":0,"responses":[],"corrections":[],"consentPurposes":[]}'::jsonb),
    'profileVersion',a.profile_version,
    'refinementUnlocked',exists(select 1 from public.memberships m where m.user_id=a.id and m.status<>'revoked'),
    'states',coalesce((select jsonb_agg(f.state order by f.feature_id) from public.feature_states f where f.user_id=a.id),'[]'::jsonb),
    'evidence',coalesce((select jsonb_agg(e.evidence order by e.id) from public.assessment_evidence e where e.user_id=a.id),'[]'::jsonb)
  ) from public.accounts a left join public.assessment_sessions s on s.user_id=a.id
  where a.id=(select auth.uid()) and a.status='active' and a.mode='evaluation' and a.cohort='evaluation'
    and a.onboarding_complete and a.dob<=(current_date-interval '18 years')::date;
$$;
revoke all on function public.read_own_assessment_snapshot() from public,anon,authenticated;
grant execute on function public.read_own_assessment_snapshot() to authenticated;

alter function public.commit_assessment(uuid,integer,uuid,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,text[])
  rename to internal_commit_assessment_v7;
revoke all on function public.internal_commit_assessment_v7(uuid,integer,uuid,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,text[])
  from public,anon,authenticated,service_role;

create function public.commit_assessment(
  p_user_id uuid,p_expected_revision integer,p_key uuid,p_command jsonb,
  p_snapshot jsonb,p_response jsonb,p_correction jsonb,p_evidence jsonb,
  p_states jsonb,p_features jsonb,p_questions jsonb,p_withdraw_features text[]
) returns integer language plpgsql security definer set search_path='' as $$
declare old_snapshot jsonb; q jsonb; area text; count_answered integer; can_refine boolean;
begin
  perform 1 from public.accounts where id=p_user_id and status='active' for update;
  if not found then raise exception 'ACCOUNT_UNAVAILABLE' using errcode='42501'; end if;
  -- Replays must reach the original hash comparison, even if this was answer 5.
  if not exists(select 1 from public.assessment_operations where user_id=p_user_id and idempotency_key=p_key) then
    select snapshot into old_snapshot from public.assessment_sessions where user_id=p_user_id;
    can_refine:=exists(select 1 from public.memberships where user_id=p_user_id and status<>'revoked');
    if not can_refine and p_response is not null and not exists(
      select 1 from jsonb_array_elements(coalesce(old_snapshot->'responses','[]'::jsonb)) r
      where r->>'questionId'=p_response->>'questionId' and r->>'status'='answered' and r->>'active'='true'
    ) then
      select value into q from jsonb_array_elements(p_questions)
        where value->>'id'=p_response->>'questionId'
          and (value->>'version')::integer=(p_response->>'questionVersion')::integer limit 1;
      select value->>'domain' into area from jsonb_array_elements(p_features)
        where value->>'id'=q->'featureIds'->>0 order by (value->>'version')::integer desc limit 1;
      select answered into count_answered from public.internal_initial_area_counts(p_user_id) where domain=area;
      if q is null or area is null or q->>'sensitivity'='restricted' or coalesce(count_answered,0)>=5
        or exists(select 1 from jsonb_array_elements(q->'prerequisites') p where p->>'type'='consent_active')
      then raise exception 'REFINEMENT_REQUIRES_MEMBERSHIP' using errcode='P0001'; end if;
    end if;
    if not can_refine and p_correction is not null and p_correction->>'action'<>'remove'
      and not exists(select 1 from public.feature_states where user_id=p_user_id
        and feature_id=p_correction->>'featureId' and state->'value'<>'null'::jsonb)
      and not exists(
        select 1 from jsonb_array_elements(coalesce(old_snapshot->'responses','[]'::jsonb)) r
        join public.assessment_question_definitions d on d.question_id=r->>'questionId'
          and d.version=(r->>'questionVersion')::integer
        where r->>'status'='answered' and r->>'active'='true'
          and d.definition->'featureIds' ? (p_correction->>'featureId')
      )
      and not exists(select 1 from jsonb_array_elements(coalesce(old_snapshot->'corrections','[]'::jsonb)) c
        where c->>'featureId'=p_correction->>'featureId' and c->>'action'<>'remove')
    then raise exception 'REFINEMENT_REQUIRES_MEMBERSHIP' using errcode='P0001'; end if;
  end if;
  return public.internal_commit_assessment_v7(p_user_id,p_expected_revision,p_key,p_command,
    p_snapshot,p_response,p_correction,p_evidence,p_states,p_features,p_questions,p_withdraw_features);
end $$;
revoke all on function public.commit_assessment(uuid,integer,uuid,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,text[]) from public,anon,authenticated;
grant execute on function public.commit_assessment(uuid,integer,uuid,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,text[]) to service_role;

-- Readiness changes invalidate cached discovery, media, game and notification decisions.
create or replace function public.matching_model_version()
returns text language sql immutable set search_path='' as $$ select 'mutual-v8'::text $$;
alter table public.matching_scores alter column model_version set default 'mutual-v8';
alter table public.recommendations alter column model_version set default 'mutual-v8';
