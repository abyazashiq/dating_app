create table public.feature_states (
  user_id uuid not null references public.accounts(id) on delete cascade,
  feature_id text not null, state jsonb not null, primary key(user_id,feature_id)
);
create table public.feature_corrections (
  id bigint generated always as identity primary key, user_id uuid not null references public.accounts(id) on delete cascade,
  feature_id text not null, correction jsonb not null, created_at timestamptz not null default now()
);
create index feature_corrections_owner_idx on public.feature_corrections(user_id,feature_id);
alter table public.feature_states enable row level security;
alter table public.feature_corrections enable row level security;
revoke all on public.feature_states,public.feature_corrections from anon,authenticated;
grant select on public.feature_states,public.feature_corrections to authenticated;
create policy feature_state_owner on public.feature_states for select to authenticated using(user_id = (select auth.uid()));
create policy feature_correction_owner on public.feature_corrections for select to authenticated using(user_id = (select auth.uid()));

-- All graph/inference inputs are produced by the trusted server from versioned content.
-- Never grant this RPC to authenticated: a caller could otherwise forge derived state.
create function public.commit_assessment(
  p_user_id uuid, p_expected_revision integer, p_key uuid, p_command jsonb,
  p_snapshot jsonb, p_response jsonb, p_correction jsonb, p_evidence jsonb,
  p_states jsonb, p_features jsonb, p_questions jsonb, p_withdraw_features text[]
) returns integer language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_revision integer; v_profile integer; v_old public.assessment_operations%rowtype; item jsonb;
begin
  -- Sorted per-user lock serialises assessment writes with account/profile transitions.
  select profile_version into v_profile from public.accounts
    where id=p_user_id and status='active' and mode='evaluation' and cohort='evaluation'
      and onboarding_complete and dob <= (current_date - interval '18 years')::date for update;
  if not found then raise exception 'ACCOUNT_UNAVAILABLE' using errcode='42501'; end if;
  select * into v_old from public.assessment_operations where user_id=p_user_id and idempotency_key=p_key;
  if found then
    if v_old.command <> p_command then raise exception 'IDEMPOTENCY_CONFLICT' using errcode='40001'; end if;
    return v_old.revision;
  end if;
  insert into public.assessment_sessions(user_id) values(p_user_id) on conflict do nothing;
  select revision into v_revision from public.assessment_sessions where user_id=p_user_id for update;
  if v_revision <> p_expected_revision then raise exception 'STALE_REVISION' using errcode='40001'; end if;
  for item in select value from jsonb_array_elements(p_features) loop
    insert into public.assessment_feature_definitions values(item->>'id',(item->>'version')::integer,item) on conflict do nothing;
    if not exists(select 1 from public.assessment_feature_definitions where feature_id=item->>'id'
      and version=(item->>'version')::integer and definition=item) then raise exception 'IMMUTABLE_CONTENT_VERSION'; end if;
  end loop;
  for item in select value from jsonb_array_elements(p_questions) loop
    insert into public.assessment_question_definitions values(item->>'id',(item->>'version')::integer,item) on conflict do nothing;
    if not exists(select 1 from public.assessment_question_definitions where question_id=item->>'id'
      and version=(item->>'version')::integer and definition=item) then raise exception 'IMMUTABLE_CONTENT_VERSION'; end if;
  end loop;
  update public.assessment_topic_consents set withdrawn_at=now()
    where user_id=p_user_id and withdrawn_at is null
    and not (p_snapshot->'consentPurposes' ? purpose);
  insert into public.assessment_topic_consents(user_id,purpose)
    select p_user_id,value from jsonb_array_elements_text(p_snapshot->'consentPurposes') as topics(value)
    where not exists(select 1 from public.assessment_topic_consents c
      where c.user_id=p_user_id and c.purpose=topics.value and c.withdrawn_at is null);
  if p_response is not null then
    insert into public.assessment_response_revisions(id,user_id,question_id,question_version,response)
      values((p_response->>'id')::uuid,p_user_id,p_response->>'questionId',(p_response->>'questionVersion')::integer,p_response);
  end if;
  if p_correction is not null then
    insert into public.feature_corrections(user_id,feature_id,correction) values(p_user_id,p_correction->>'featureId',p_correction);
  end if;
  -- Withdrawal purges raw restricted history, not merely its active flag.
  delete from public.assessment_response_revisions where user_id=p_user_id and question_id=any(p_withdraw_features);
  delete from public.feature_corrections where user_id=p_user_id and feature_id=any(p_withdraw_features);
  -- Operations contain only command fingerprints, never personal response bodies.
  delete from public.assessment_evidence where user_id=p_user_id;
  insert into public.assessment_evidence(id,user_id,feature_id,evidence)
    select value->>'id',p_user_id,value->>'featureId',value from jsonb_array_elements(p_evidence);
  v_profile := coalesce(v_profile,0)+1;
  delete from public.feature_states where user_id=p_user_id;
  insert into public.feature_states(user_id,feature_id,state)
    select p_user_id,value->>'featureId',jsonb_set(value,'{version}',to_jsonb(v_profile)) from jsonb_array_elements(p_states);
  update public.accounts set profile_version=v_profile where id=p_user_id;
  update public.assessment_sessions set revision=v_revision+1,
    snapshot=jsonb_set(p_snapshot,'{revision}',to_jsonb(v_revision+1)), updated_at=now() where user_id=p_user_id;
  insert into public.assessment_operations values(p_user_id,p_key,p_command,v_revision+1);
  insert into public.assessment_events(user_id,profile_version) values(p_user_id,v_profile);
  return v_revision+1;
end $$;
revoke all on function public.commit_assessment(uuid,integer,uuid,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,text[]) from public,anon,authenticated;
grant execute on function public.commit_assessment(uuid,integer,uuid,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,text[]) to service_role;
