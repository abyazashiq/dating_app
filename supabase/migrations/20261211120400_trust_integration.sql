-- Trust integration: account -> connection -> reservation lock order.
-- Internal helpers are never browser-callable. No replacement credit arithmetic
-- for releases: primary's generation-aware internal_release remains authoritative.
create function public.internal_trust_limit(p_scope text,p_limit integer)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.check_rate_limit('trust:'||p_scope,p_limit) then
    raise exception 'rate limited' using errcode='54000';
  end if;
end $$;

create function public.internal_trust_known_target(p_actor uuid,p_target uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select p_actor<>p_target and exists(
    select 1 from public.accounts a join public.accounts b on b.id=p_target
    where a.id=p_actor and a.mode='evaluation' and b.mode=a.mode and b.cohort=a.cohort
    and (
      exists(select 1 from public.connections c
        where c.user_low=least(p_actor,p_target) and c.user_high=greatest(p_actor,p_target))
      or exists(select 1 from public.recommendations r
        where r.user_id=p_actor and r.candidate_id=p_target)
    )
  )
$$;

-- Rare moderation/deletion transitions serialize the evaluation cohort. Locking
-- a snapshot of only existing neighbours misses a concurrently created pair.
-- This bounded evaluation-only choice avoids that race while retaining canonical
-- ordering with all existing pair mutations. No cross-cohort/global member browse.
create function public.internal_trust_lock_cohort(p_subject uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform 1 from public.accounts a where a.cohort='evaluation' and a.mode='evaluation'
    and exists(select 1 from public.accounts s where s.id=p_subject and s.cohort=a.cohort and s.mode=a.mode)
    order by a.id for update;
end $$;

create function public.internal_trust_close(p_connection uuid,p_block boolean default false)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform 1 from public.connections where id=p_connection for update;
  update public.connections set state=case when p_block then 'blocked' else 'closed' end,
    closed_at=coalesce(closed_at,now()),state_version=state_version+1
    where id=p_connection and state in ('reserved','qualified');
  perform public.internal_release(p_connection);
  update public.game_sessions set stage='closed',state_version=state_version+1
    where connection_id=p_connection and stage in ('invited','active');
  update public.game_rounds r set state='closed',version=version+1
    from public.game_sessions s where r.session_id=s.id and s.connection_id=p_connection and r.state='open';
end $$;

create function public.internal_trust_stop_clock(p_subject uuid,p_revoke boolean default false)
returns void language plpgsql security definer set search_path='' as $$
begin
  update public.memberships set
    active_seconds=active_seconds+case when status='active' then
      greatest(coalesce(extract(epoch from now()-clock_started_at)::bigint,0),0) else 0 end,
    clock_started_at=null,status=case when p_revoke then 'revoked' else 'paused' end
    where user_id=p_subject and (status='active' or (p_revoke and status='paused'));
end $$;

create or replace function public.trust_block(p_target uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=public.trust_require_actor(); b uuid; c record;
begin
  perform public.internal_trust_limit('block',10);
  perform 1 from public.accounts where id in(u,p_target) order by id for update;
  if not public.internal_trust_known_target(u,p_target) then
    raise exception 'target unavailable' using errcode='22023';
  end if;
  insert into public.blocks(blocker_id,blocked_id) values(u,p_target)
    on conflict(blocker_id,blocked_id) do update set blocker_id=excluded.blocker_id returning id into b;
  for c in select id from public.connections where user_low=least(u,p_target) and user_high=greatest(u,p_target)
    order by id loop
    perform public.internal_trust_close(c.id,true);
  end loop;
  update public.interests set status='withdrawn' where
    (user_id=u and target_id=p_target) or (user_id=p_target and target_id=u);
  update public.recommendations set status='expired' where
    (user_id=u and candidate_id=p_target) or (user_id=p_target and candidate_id=u);
  insert into public.outbox(event_key,category,entity_id,status)
    values('block:'||b,'trust.blocked',b,'completed') on conflict(event_key) do update set status='completed';
  return b;
end $$;

create or replace function public.trust_unblock(p_target uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=public.trust_require_actor();
begin
  perform public.internal_trust_limit('unblock',10);
  perform 1 from public.accounts where id in(u,p_target) order by id for update;
  delete from public.blocks where blocker_id=u and blocked_id=p_target;
  return true;
end $$;

create or replace function public.trust_report(p_target uuid,p_category text,p_notes text default '',p_evidence text default '')
returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=public.trust_require_actor(); r uuid;
begin
  perform public.internal_trust_limit('report',5);
  perform pg_advisory_xact_lock(hashtextextended(u::text,9000));
  perform 1 from public.accounts where id in(u,p_target) order by id for key share;
  if not public.internal_trust_known_target(u,p_target) then
    raise exception 'target unavailable' using errcode='22023';
  end if;
  if (select count(*) from public.reports where reporter_id=u and created_at>now()-interval '1 day')>=10 then
    raise exception 'report limit reached' using errcode='54000';
  end if;
  insert into public.reports(reporter_id,target_id,cohort,category,notes,evidence,severity)
    values(u,p_target,'evaluation',p_category,p_notes,p_evidence,
      case when p_category in ('underage_concern','unsafe_behavior') then 'urgent' else 'standard' end)
    returning id into r;
  return r;
end $$;

create or replace function public.trust_update_settings(p_notifications boolean,p_focus boolean,p_pause boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=public.trust_require_actor();
begin
  perform public.internal_trust_limit('settings',10);
  if p_notifications is null or p_focus is null or p_pause is null then
    raise exception 'invalid settings' using errcode='22023';
  end if;
  -- set_discovery_mode owns membership-clock transitions. Focus preserves existing
  -- conversations but stops new discovery AND stops the active delivery clock.
  perform 1 from public.accounts where id=u for update;
  if p_pause or p_focus then perform public.set_discovery_mode('paused'); end if;
  insert into public.trust_settings(user_id,notifications_enabled,focus_mode) values(u,p_notifications,p_focus)
    on conflict(user_id) do update set notifications_enabled=excluded.notifications_enabled,
      focus_mode=excluded.focus_mode,updated_at=now();
  return true;
end $$;

-- Keep original audited/versioned case implementation private and wrap it in
-- canonical locks and synchronous lifecycle work. Restore never restarts a clock.
alter function public.trust_moderate(uuid,text,text,integer) rename to internal_trust_moderate_case;
revoke all on function public.internal_trust_moderate_case(uuid,text,text,integer) from public,anon,authenticated;
create function public.trust_moderate(p_report uuid,p_action text,p_reason text,p_version integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=public.trust_require_actor(true); target uuid; c record; result jsonb;
begin
  perform public.internal_trust_limit('moderate',20);
  select target_id into target from public.reports where id=p_report and cohort='evaluation';
  if target is not null then perform public.internal_trust_lock_cohort(target); end if;
  result:=public.internal_trust_moderate_case(p_report,p_action,p_reason,p_version);
  if p_action in ('restrict','suspend') then
    perform public.internal_trust_stop_clock(target);
    if p_action='restrict' then update public.accounts set discovery_state='paused' where id=target; end if;
    for c in select id from public.connections where target in(user_low,user_high) order by id loop
      perform public.internal_trust_close(c.id);
    end loop;
  end if;
  if p_action='warn' and target is not null then
    insert into public.notifications(user_id,category,event_key)
      select target,'moderation_warning','warning:'||p_report||':'||(p_version+1)
      where not exists(select 1 from public.trust_settings where user_id=target and not notifications_enabled)
      on conflict(event_key) do nothing;
  end if;
  return result;
end $$;
grant execute on function public.trust_moderate(uuid,text,text,integer) to authenticated;
revoke all on function public.trust_moderate(uuid,text,text,integer) from public,anon;

alter table public.moderation_actions drop constraint moderation_actions_action_check;
alter table public.moderation_actions add constraint moderation_actions_action_check
  check(action in ('review','warn','restrict','suspend','restore','dismiss','restore_credit'));
create function public.trust_restore_credit(p_report uuid,p_connection uuid,p_reason text,p_version integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=public.trust_require_actor(true); q public.reports; c public.connections;
  r public.credit_reservations; inserted uuid;
begin
  perform public.internal_trust_limit('restore-credit',10);
  select * into q from public.reports where id=p_report and cohort='evaluation';
  if q.reporter_id is null or q.target_id is null or length(trim(p_reason)) not between 10 and 1000 then
    raise exception 'case unavailable' using errcode='22023';
  end if;
  perform 1 from public.accounts where id in(q.reporter_id,q.target_id) order by id for update;
  select * into q from public.reports where id=p_report for update;
  if q.version is distinct from p_version then raise exception 'case changed' using errcode='40001'; end if;
  select * into c from public.connections where id=p_connection
    and user_low=least(q.reporter_id,q.target_id) and user_high=greatest(q.reporter_id,q.target_id) for update;
  if not found then raise exception 'connection unavailable' using errcode='22023'; end if;
  select * into r from public.credit_reservations where connection_id=c.id and user_id=q.reporter_id for update;
  if not found or r.status<>'consumed' then raise exception 'no consumed credit' using errcode='22023'; end if;
  -- Restore only the reporting member's one adjudicated consumed credit.
  insert into public.credit_entries(user_id,membership_id,connection_id,event_key,kind,available_delta,reserved_delta,consumed_delta)
    values(r.user_id,r.membership_id,c.id,'moderation-restore:'||r.id||':'||coalesce(to_jsonb(r)->>'generation','1'),'restore',1,0,-1)
    on conflict(event_key) do nothing returning id into inserted;
  if inserted is null then raise exception 'credit already restored' using errcode='22023'; end if;
  update public.credit_reservations set status='released' where id=r.id;
  insert into public.moderation_actions(report_id,actor_id,action,reason) values(q.id,u,'restore_credit',trim(p_reason));
  update public.reports set version=version+1,assigned_to=u,updated_at=now() where id=q.id;
  insert into public.audit_events(actor_id,action,entity_id) values(u,'moderation.restore_credit',q.id);
  return jsonb_build_object('id',q.id,'restored',true,'version',p_version+1);
end $$;

create function public.trust_moderation_cases()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  perform public.trust_require_actor(true);
  perform public.internal_trust_limit('case-context',30);
  return (select coalesce(jsonb_agg(to_jsonb(q)||jsonb_build_object('connections',(
    select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'state',c.state,
      'reporterCredit',(select r.status from public.credit_reservations r where r.connection_id=c.id and r.user_id=q.reporter_id))),'[]'::jsonb)
    from public.connections c where c.user_low=least(q.reporter_id,q.target_id)
      and c.user_high=greatest(q.reporter_id,q.target_id)
  )) order by (q.severity='urgent') desc,q.created_at desc),'[]'::jsonb)
  from (select * from public.reports where cohort='evaluation'
    order by (severity='urgent') desc,created_at desc limit 100) q);
end $$;

-- Exact M02/M03 adapters. Immutable shared content definitions are not personal
-- rows and are deliberately retained. No arbitrary table names or executable hooks.
create function public.trust_cleanup_assessment(p_subject uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  delete from public.assessment_sessions where user_id=p_subject;
  delete from public.assessment_response_revisions where user_id=p_subject;
  delete from public.assessment_evidence where user_id=p_subject;
  delete from public.assessment_operations where user_id=p_subject;
  delete from public.assessment_events where user_id=p_subject;
  delete from public.assessment_topic_consents where user_id=p_subject;
  return not exists(select 1 from public.assessment_sessions where user_id=p_subject)
    and not exists(select 1 from public.assessment_response_revisions where user_id=p_subject)
    and not exists(select 1 from public.assessment_evidence where user_id=p_subject)
    and not exists(select 1 from public.assessment_operations where user_id=p_subject)
    and not exists(select 1 from public.assessment_events where user_id=p_subject)
    and not exists(select 1 from public.assessment_topic_consents where user_id=p_subject);
end $$;
create function public.trust_cleanup_inference(p_subject uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  delete from public.feature_states where user_id=p_subject;
  delete from public.feature_corrections where user_id=p_subject;
  return not exists(select 1 from public.feature_states where user_id=p_subject)
    and not exists(select 1 from public.feature_corrections where user_id=p_subject);
end $$;
create function public.trust_export_assessment()
returns jsonb language sql security definer set search_path='' as $$
  select jsonb_build_object(
    'session',(select to_jsonb(s)-'user_id' from public.assessment_sessions s where user_id=auth.uid()),
    'responseRevisions',(select coalesce(jsonb_agg(to_jsonb(s)-'user_id'),'[]'::jsonb) from public.assessment_response_revisions s where user_id=auth.uid()),
    'evidence',(select coalesce(jsonb_agg(to_jsonb(s)-'user_id'),'[]'::jsonb) from public.assessment_evidence s where user_id=auth.uid()),
    'operations',(select coalesce(jsonb_agg(to_jsonb(s)-'user_id'),'[]'::jsonb) from public.assessment_operations s where user_id=auth.uid()),
    'events',(select coalesce(jsonb_agg(to_jsonb(s)-'user_id'),'[]'::jsonb) from public.assessment_events s where user_id=auth.uid()),
    'topicConsents',(select coalesce(jsonb_agg(to_jsonb(s)-'user_id'),'[]'::jsonb) from public.assessment_topic_consents s where user_id=auth.uid())
  )
$$;
create function public.trust_export_inference()
returns jsonb language sql security definer set search_path='' as $$
  select jsonb_build_object(
    'states',(select coalesce(jsonb_agg(to_jsonb(s)-'user_id'),'[]'::jsonb) from public.feature_states s where user_id=auth.uid()),
    'corrections',(select coalesce(jsonb_agg(to_jsonb(s)-'user_id'),'[]'::jsonb) from public.feature_corrections s where user_id=auth.uid())
  )
$$;

create or replace function public.trust_begin_deletion(p_subject uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare request uuid; c record;
begin
  perform public.internal_trust_lock_cohort(p_subject);
  if not exists(select 1 from public.accounts where id=p_subject and status in ('active','deleted')
    and mode='evaluation' and cohort='evaluation') then raise exception 'account unavailable' using errcode='42501'; end if;
  insert into public.privacy_requests(subject_id,kind,status) values(p_subject,'deletion','pending')
    on conflict(subject_id) where kind='deletion' do update set subject_id=excluded.subject_id returning id into request;
  for c in select id from public.connections where p_subject in(user_low,user_high) order by id loop
    perform public.internal_trust_close(c.id);
  end loop;
  perform public.internal_trust_stop_clock(p_subject,true);
  update public.orders set status='cancelled' where user_id=p_subject and status='pending';
  update public.accounts set status='deleted',discovery_state='exited' where id=p_subject;
  insert into public.audit_events(actor_id,action,entity_id) values(p_subject,'privacy.deletion_requested',request);
  insert into public.outbox(event_key,category,entity_id) values('deletion:'||request,'privacy.deletion',request)
    on conflict(event_key) do nothing;
  return request;
end $$;

create function public.trust_deletion_storage_manifest(p_request uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare subject uuid; objects jsonb;
begin
  select subject_id into subject from public.privacy_requests where id=p_request and kind='deletion' and status<>'completed';
  if subject is null then raise exception 'request unavailable' using errcode='22023'; end if;
  if to_regclass('storage.objects') is null then
    return jsonb_build_object('available',false,'objects','[]'::jsonb);
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('bucket',o.bucket_id,'name',o.name)),'[]'::jsonb) into objects
    from storage.objects o where o.owner_id=subject::text or to_jsonb(o)->>'owner'=subject::text
    or (coalesce(nullif(o.owner_id,''),nullif(to_jsonb(o)->>'owner','')) is null and (
      o.name like subject::text||'/%'
      or exists(select 1 from public.media m where m.user_id=subject and m.path in(o.name,o.bucket_id||'/'||o.name))
    ));
  return jsonb_build_object('available',true,'objects',objects);
end $$;

create function public.trust_verify_storage_cleanup(p_request uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare manifest jsonb; subject uuid;
begin
  select subject_id into subject from public.privacy_requests where id=p_request and kind='deletion' and status<>'completed' for update;
  if subject is null then return false; end if;
  manifest:=public.trust_deletion_storage_manifest(p_request);
  if not (manifest->>'available')::boolean or jsonb_array_length(manifest->'objects')<>0 then return false; end if;
  delete from public.media where user_id=subject;
  insert into public.privacy_cleanup_receipts(request_id,scope) values(p_request,'storage') on conflict do nothing;
  return true;
end $$;

create function public.trust_revoke_deletion_sessions(p_request uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare subject uuid;
begin
  select subject_id into subject from public.privacy_requests where id=p_request and kind='deletion' and status<>'completed' for update;
  if subject is null then return false; end if;
  -- SDK global sign-out is attempted first. This narrowly scoped retry path
  -- returns no tokens and operates only on an already hidden deletion subject.
  if not exists(select 1 from public.accounts where id=subject and status='deleted')
    or to_regclass('auth.sessions') is null or to_regclass('auth.refresh_tokens') is null then return false; end if;
  delete from auth.refresh_tokens where user_id::text=subject::text;
  delete from auth.sessions where user_id=subject;
  if exists(select 1 from auth.refresh_tokens where user_id::text=subject::text)
    or exists(select 1 from auth.sessions where user_id=subject) then return false; end if;
  insert into public.privacy_cleanup_receipts(request_id,scope) values(p_request,'sessions') on conflict do nothing;
  return true;
end $$;

create function public.trust_purge_known_scopes(p_request uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare subject uuid; pair_ids uuid[]; scope text; missing jsonb;
begin
  select subject_id into subject from public.privacy_requests where id=p_request and kind='deletion' and status<>'completed';
  if subject is null then raise exception 'request unavailable' using errcode='22023'; end if;
  perform public.internal_trust_lock_cohort(subject);
  perform 1 from public.privacy_requests where id=p_request for update;
  if exists(select 1 from public.privacy_requests where id=p_request and status='processing' and next_attempt_at>now()) then
    return jsonb_build_object('id',p_request,'busy',true);
  end if;
  if not exists(select 1 from public.accounts where id=subject and status='deleted') then
    raise exception 'deletion not authorized' using errcode='42501';
  end if;
  select coalesce(array_agg(id),'{}'::uuid[]) into pair_ids from public.connections where subject in(user_low,user_high);
  for scope in select id::text from public.connections where id=any(pair_ids) order by id loop
    perform public.internal_trust_close(scope::uuid);
  end loop;
  -- Minimize safety records, do not retain prose that may identify either party.
  update public.moderation_actions set reason='[Redacted during account erasure]'
    where report_id in(select id from public.reports where subject in(reporter_id,target_id));
  update public.moderation_actions set actor_id=null,reason='[Redacted during account erasure]' where actor_id=subject;
  update public.moderation_actions set reason='[Redacted during account erasure]'
    where report_id in(select id from public.reports where assigned_to=subject);
  update public.reports set notes='',evidence='',reporter_id=case when reporter_id=subject then null else reporter_id end,
    target_id=case when target_id=subject then null else target_id end,
    assigned_to=case when assigned_to=subject then null else assigned_to end
    where subject in(reporter_id,target_id,assigned_to);
  delete from public.blocks where subject in(blocker_id,blocked_id);
  delete from public.trust_restrictions where user_id=subject;
  delete from public.trust_settings where user_id=subject;
  delete from public.notifications where user_id=subject or entity_id=any(pair_ids)
    or entity_id in(select id from public.game_sessions where connection_id=any(pair_ids));
  delete from public.messages where sender_id=subject;
  delete from public.game_reflections where user_id=subject;
  delete from public.game_answers where user_id=subject;
  delete from public.game_continuations where user_id=subject;
  delete from public.game_requests where user_id=subject;
  update public.game_rounds set arrangement=null,arrangement_by=null,arrangement_accepted=false where arrangement_by=subject;
  delete from public.game_sessions where created_by=subject or connection_id=any(pair_ids);
  delete from public.game_participants where user_id=subject;
  delete from public.connections where id=any(pair_ids);
  delete from public.interests where subject in(user_id,target_id);
  delete from public.outcomes where user_id=subject;
  delete from public.credit_reservations where user_id=subject;
  delete from public.credit_entries where user_id=subject;
  delete from public.memberships where user_id=subject;
  delete from public.payments where user_id=subject;
  delete from public.orders where user_id=subject;
  delete from public.recommendations where subject in(user_id,candidate_id);
  delete from public.recommendation_batches where user_id=subject;
  delete from public.matching_scores where subject in(user_id,candidate_id);
  delete from public.matching_readiness where user_id=subject;
  delete from public.availability_snapshots where user_id=subject;
  delete from public.waitlist where user_id=subject;
  delete from public.research_consent_history where user_id=subject;
  delete from public.research_consent where user_id=subject;
  delete from public.metric_events where user_id=subject;
  delete from public.member_profiles where user_id=subject;
  delete from public.partner_preferences where user_id=subject;
  delete from public.consents where user_id=subject;
  delete from public.privacy_requests where subject_id=subject and kind='export';
  delete from public.outbox where entity_id=subject or entity_id=any(pair_ids)
    or position(subject::text in event_key)>0;
  update public.audit_events set actor_id=null where actor_id=subject;
  update public.audit_events set entity_id=null where entity_id=subject or entity_id=any(pair_ids);
  -- A minimal non-discoverable tombstone retains only the FK needed until Auth
  -- hard-deletion, which then cascades it away. No real DOB/profile remains.
  update public.accounts set dob=date '1900-01-01',onboarding_complete=false,profile_version=0,role='member',
    last_active=now(),updated_at=now() where id=subject;
  delete from public.rate_limits where user_id=subject;
  -- Successful DELETEs above are not enough: verify each domain's postcondition.
  if exists(select 1 from public.member_profiles where user_id=subject)
    or exists(select 1 from public.partner_preferences where user_id=subject)
    or exists(select 1 from public.consents where user_id=subject)
    or exists(select 1 from public.connections where subject in(user_low,user_high))
    or exists(select 1 from public.interests where subject in(user_id,target_id))
    or exists(select 1 from public.outcomes where user_id=subject)
    or exists(select 1 from public.orders where user_id=subject)
    or exists(select 1 from public.payments where user_id=subject)
    or exists(select 1 from public.memberships where user_id=subject)
    or exists(select 1 from public.credit_entries where user_id=subject)
    or exists(select 1 from public.credit_reservations where user_id=subject)
    or exists(select 1 from public.matching_scores where subject in(user_id,candidate_id))
    or exists(select 1 from public.recommendations where subject in(user_id,candidate_id))
    or exists(select 1 from public.recommendation_batches where user_id=subject)
    or exists(select 1 from public.matching_readiness where user_id=subject)
    or exists(select 1 from public.availability_snapshots where user_id=subject)
    or exists(select 1 from public.waitlist where user_id=subject)
    or exists(select 1 from public.messages where sender_id=subject)
    or exists(select 1 from public.notifications where user_id=subject)
    or exists(select 1 from public.game_sessions where created_by=subject)
    or exists(select 1 from public.game_answers where user_id=subject)
    or exists(select 1 from public.game_reflections where user_id=subject)
    or exists(select 1 from public.game_participants where user_id=subject)
    or exists(select 1 from public.game_continuations where user_id=subject)
    or exists(select 1 from public.game_requests where user_id=subject)
    or exists(select 1 from public.game_rounds where arrangement_by=subject)
    or exists(select 1 from public.research_consent where user_id=subject)
    or exists(select 1 from public.research_consent_history where user_id=subject)
    or exists(select 1 from public.metric_events where user_id=subject)
    or exists(select 1 from public.blocks where subject in(blocker_id,blocked_id))
    or exists(select 1 from public.trust_settings where user_id=subject)
    or exists(select 1 from public.trust_restrictions where user_id=subject)
    or exists(select 1 from public.reports where subject in(reporter_id,target_id,assigned_to))
    or exists(select 1 from public.moderation_actions where actor_id=subject) then
    raise exception 'cleanup verification failed';
  end if;
  foreach scope in array array['identity','matching','membership','connections','games','chat','research'] loop
    insert into public.privacy_cleanup_receipts(request_id,scope) values(p_request,scope) on conflict do nothing;
  end loop;
  if public.trust_cleanup_assessment(subject) then
    insert into public.privacy_cleanup_receipts(request_id,scope) values(p_request,'assessment') on conflict do nothing;
  end if;
  if public.trust_cleanup_inference(subject) then
    insert into public.privacy_cleanup_receipts(request_id,scope) values(p_request,'inference') on conflict do nothing;
  end if;
  select coalesce(jsonb_agg(s),'[]'::jsonb) into missing
    from unnest(array['identity','assessment','inference','matching','membership','connections','games','chat','storage','research','sessions']) s
    where not exists(select 1 from public.privacy_cleanup_receipts r where r.request_id=p_request and r.scope=s);
  update public.privacy_requests set status=case when jsonb_array_length(missing)=0 then 'pending' else 'blocked' end,
    last_error_code=case when jsonb_array_length(missing)=0 then null else 'CLEANUP_SCOPES_PENDING' end,
    next_attempt_at=now() where id=p_request;
  return jsonb_build_object('id',p_request,'missingScopes',missing);
end $$;

-- Keep only an unlinkable minimal job receipt once external Auth erasure is verified.
alter table public.privacy_requests alter column subject_id drop not null;
create or replace function public.trust_finish_deletion(p_request uuid,p_success boolean)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  update public.privacy_requests set status=case when p_success then 'completed' else 'blocked' end,
    auth_deleted_at=case when p_success then now() end,completed_at=case when p_success then now() end,
    subject_id=case when p_success then null else subject_id end,
    last_error_code=case when p_success then null else 'AUTH_DELETE_RETRY' end,
    next_attempt_at=now()+interval '1 hour'
    where id=p_request and status='processing' and cleanup_verified_at is not null;
  return found;
end $$;

-- Normalized own-authored text, not partner rows. Remove known member names,
-- UUIDs, e-mail addresses and phone-like sequences; never include relational IDs.
create function public.internal_trust_redact_text(p_text text,p_owner uuid)
returns text language plpgsql stable security definer set search_path='' as $$
declare result text:=lower(p_text); name text;
begin
  for name in select distinct lower(p.display_name) from public.member_profiles p
    join public.connections c on p.user_id in(c.user_low,c.user_high)
    where p_owner in(c.user_low,c.user_high) and p.user_id<>p_owner loop
    result:=replace(result,name,'[member redacted]');
  end loop;
  result:=regexp_replace(result,'[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}','[identifier redacted]','gi');
  result:=regexp_replace(result,'[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}','[email redacted]','gi');
  return regexp_replace(result,'\+?[0-9][0-9 ()-]{6,}[0-9]','[number redacted]','g');
end $$;

create function public.trust_export_own_data()
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=public.trust_require_actor(); data jsonb; assessment jsonb; inference jsonb; missing jsonb;
begin
  perform public.internal_trust_limit('export',2);
  assessment:=public.trust_export_assessment(); inference:=public.trust_export_inference();
  missing:=case when assessment is null and inference is null then '["assessment","inference"]'::jsonb
    when assessment is null then '["assessment"]'::jsonb when inference is null then '["inference"]'::jsonb else '[]'::jsonb end;
  data:=jsonb_build_object(
    'account',(select to_jsonb(a) from public.accounts a where id=u),
    'profile',(select to_jsonb(p)-'user_id' from public.member_profiles p where user_id=u),
    'preferences',(select to_jsonb(p)-'user_id' from public.partner_preferences p where user_id=u),
    'consents',(select coalesce(jsonb_agg(to_jsonb(x)-'user_id'),'[]'::jsonb) from public.consents x where user_id=u),
    'orders',(select coalesce(jsonb_agg(to_jsonb(x)-'user_id'-'request_key'),'[]'::jsonb) from public.orders x where user_id=u),
    'payments',(select coalesce(jsonb_agg(to_jsonb(x)-'user_id'),'[]'::jsonb) from public.payments x where user_id=u),
    'memberships',(select coalesce(jsonb_agg(to_jsonb(x)-'user_id'),'[]'::jsonb) from public.memberships x where user_id=u),
    'credits',(select coalesce(jsonb_agg(to_jsonb(x)-'user_id'-'connection_id'-'event_key'),'[]'::jsonb) from public.credit_entries x where user_id=u),
    'reservations',(select coalesce(jsonb_agg(to_jsonb(x)-'user_id'-'connection_id'),'[]'::jsonb) from public.credit_reservations x where user_id=u),
    'connections',(select coalesce(jsonb_agg(jsonb_build_object('state',state,'createdAt',created_at,'closedAt',closed_at)),'[]'::jsonb)
      from public.connections where u in(user_low,user_high)),
    'ownInterests',(select coalesce(jsonb_agg(jsonb_build_object('status',status,'createdAt',created_at)),'[]'::jsonb) from public.interests where user_id=u),
    'ownConfirmations',(select coalesce(jsonb_agg(jsonb_build_object('confirmed',confirmed,'createdAt',created_at)),'[]'::jsonb) from public.qualification_confirmations where user_id=u),
    'outcomes',(select coalesce(jsonb_agg(to_jsonb(x)-'user_id'),'[]'::jsonb) from public.outcomes x where user_id=u),
    'ownMessages',(select coalesce(jsonb_agg(jsonb_build_object('text',public.internal_trust_redact_text(body,u),'kind',kind,'createdAt',created_at,'deletedAt',deleted_at)
      order by created_at,id),'[]'::jsonb) from public.messages where sender_id=u),
    'ownGameAnswers',(select coalesce(jsonb_agg(jsonb_build_object('choice',choice,'ownPrediction',prediction,'submittedAt',submitted_at)),'[]'::jsonb) from public.game_answers where user_id=u),
    'ownGameReflections',(select coalesce(jsonb_agg(jsonb_build_object('kind',kind,'text',public.internal_trust_redact_text(body,u),'createdAt',created_at)),'[]'::jsonb) from public.game_reflections where user_id=u),
    'ownGameParticipation',(select coalesce(jsonb_agg(jsonb_build_object('consent',consent,'paused',paused,'joinedAt',joined_at)),'[]'::jsonb) from public.game_participants where user_id=u),
    'ownGameInvitations',(select coalesce(jsonb_agg(jsonb_build_object('mechanic',mechanic,'stage',stage,'createdAt',created_at)),'[]'::jsonb) from public.game_sessions where created_by=u),
    'ownGameContinuations',(select count(*) from public.game_continuations where user_id=u),
    'ownGameDecisions',(select coalesce(jsonb_agg(jsonb_build_object(
      'action',payload->>'action','choice',payload->'payload'->'choice','prediction',payload->'payload'->'prediction',
      'kind',payload->'payload'->'kind','deeperConsent',payload->'payload'->'deeperConsent',
      'text',public.internal_trust_redact_text(payload->'payload'->>'body',u))),'[]'::jsonb) from public.game_requests where user_id=u),
    'ownGameArrangements',(select coalesce(jsonb_agg(jsonb_build_object('text',public.internal_trust_redact_text(arrangement,u))),'[]'::jsonb) from public.game_rounds where arrangement_by=u),
    'notifications',(select coalesce(jsonb_agg(to_jsonb(x)-'user_id'-'entity_id'-'event_key'),'[]'::jsonb) from public.notifications x where user_id=u),
    'mediaMetadata',(select coalesce(jsonb_agg(to_jsonb(x)-'user_id'),'[]'::jsonb) from public.media x where user_id=u),
    'recommendationChoices',(select coalesce(jsonb_agg(jsonb_build_object('status',status,'createdAt',created_at,'rank',rank)),'[]'::jsonb) from public.recommendations where user_id=u),
    'availability',(select coalesce(jsonb_agg(to_jsonb(x)-'user_id'),'[]'::jsonb) from public.availability_snapshots x where user_id=u),
    'waitlist',(select to_jsonb(x)-'user_id' from public.waitlist x where user_id=u),
    'readiness',(select to_jsonb(x)-'user_id' from public.matching_readiness x where user_id=u),
    'blocks',(select coalesce(jsonb_agg(jsonb_build_object('createdAt',created_at)),'[]'::jsonb) from public.blocks where blocker_id=u),
    'reports',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'category',category,'status',status,'createdAt',created_at)),'[]'::jsonb) from public.reports where reporter_id=u),
    'requests',(select coalesce(jsonb_agg(to_jsonb(x)-'subject_id'),'[]'::jsonb) from public.privacy_requests x where subject_id=u),
    'settings',(select to_jsonb(x)-'user_id' from public.trust_settings x where user_id=u),
    'researchConsent',(select to_jsonb(x)-'user_id' from public.research_consent x where user_id=u),
    'researchConsentHistory',(select coalesce(jsonb_agg(to_jsonb(x)-'user_id'),'[]'::jsonb) from public.research_consent_history x where user_id=u),
    'experienceFeedback',(select to_jsonb(x)-'user_id' from public.metric_events x where user_id=u),
    'auditTrail',(select coalesce(jsonb_agg(jsonb_build_object('action',action,'createdAt',created_at)),'[]'::jsonb) from public.audit_events where actor_id=u),
    'assessment',assessment,'inference',inference
  );
  return jsonb_build_object('generatedAt',now(),'status',case when jsonb_array_length(missing)=0 then 'complete' else 'partial' end,
    'sections',data,'unavailable',missing,'redactions',
    'Partner rows and relational IDs omitted. Own authored text is lowercased and known member names, UUIDs, email and phone-like text are redacted. Free text may still contain context; this is not an anonymity guarantee.');
end $$;

create or replace function public.trust_record_export()
returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=public.trust_require_actor(); r uuid; complete boolean;
begin
  perform public.internal_trust_limit('record-export',2);
  complete:=public.trust_export_assessment() is not null and public.trust_export_inference() is not null;
  insert into public.privacy_requests(subject_id,kind,status,last_error_code,completed_at)
    values(u,'export',case when complete then 'completed' else 'blocked' end,
      case when complete then null else 'ASSESSMENT_INFERENCE_EXPORT_PENDING' end,
      case when complete then now() end) returning id into r;
  return r;
end $$;

create or replace function public.research_operational_metrics()
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
  perform public.trust_require_actor(true);
  perform public.internal_trust_limit('metrics',30);
  with members as (
    select * from public.accounts where cohort='evaluation' and mode='evaluation' and role='member' and status<>'deleted'
  ), latest_outcome as (
    select distinct on(o.user_id) o.user_id,o.category from public.outcomes o join members a on a.id=o.user_id
      order by o.user_id,o.created_at desc,o.id desc
  ), pairs as (
    select c.* from public.connections c join members a on a.id=c.user_low join members b on b.id=c.user_high
      where c.cohort='evaluation'
  )
  select jsonb_build_object(
    'cohort','evaluation','synthetic',true,'denominator','all non-deleted evaluation member accounts; state counts overlap',
    'members',count(*),'active',count(*) filter(where status='active'),
    'paused',count(*) filter(where discovery_state='paused'),'suspended',count(*) filter(where status='suspended'),
    'inactive30Days',count(*) filter(where last_active<now()-interval '30 days'),
    'lastActiveUnknown',count(*) filter(where last_active is null),
    'demoActivations',(select count(distinct m.user_id) from public.memberships m join members a on a.id=m.user_id
      join public.orders o on o.id=m.order_id join public.payments p on p.order_id=o.id
      where o.status='succeeded' and p.status='succeeded' and o.simulated and p.simulated),
    'membershipHolders',(select count(distinct user_id) from public.memberships where user_id in(select id from members)),
    'mutualInterests',(select count(*) from pairs),
    'qualifiedIntroductions',(select count(*) from pairs c where c.state='qualified'
      or (select count(*) from public.qualification_confirmations q where q.connection_id=c.id and q.confirmed)=2),
    'positiveExits',count(*) filter(where discovery_state='exited' and lo.category='found_connection'),
    'dissatisfiedExits',count(*) filter(where discovery_state='exited' and lo.category='dissatisfied'),
    'exitedOutcomeUnknown',count(*) filter(where discovery_state='exited' and (lo.category is null or lo.category not in('found_connection','dissatisfied'))),
    'noOutcomeResponse',count(*) filter(where lo.user_id is null),
    'selfReportedUnknown',count(*) filter(where lo.category in('other','prefer_not_to_say')),
    'selfReportedPositive',(select count(*) from public.metric_events f join members a on a.id=f.user_id where f.outcome='positive'),
    'selfReportedDissatisfied',(select count(*) from public.metric_events f join members a on a.id=f.user_id where f.outcome='dissatisfied'),
    'payingCohortDenominator',(select count(distinct m.user_id) from public.memberships m join members a on a.id=m.user_id
      join public.orders o on o.id=m.order_id join public.payments p on p.order_id=o.id
      where o.status='succeeded' and p.status='succeeded' and o.simulated and p.simulated),
    'limitations','Fictional evaluation state only. Demo activations require succeeded demo order/payment. Mutual interests count persisted bilateral connections. Exit results use latest explicit self-report, not inactivity or verified relationships. No real revenue or traction.'
  ) into result from members a left join latest_outcome lo on lo.user_id=a.id;
  return result;
end $$;

revoke all on function public.internal_trust_limit(text,integer),public.internal_trust_known_target(uuid,uuid),
  public.internal_trust_lock_cohort(uuid),public.internal_trust_close(uuid,boolean),
  public.internal_trust_stop_clock(uuid,boolean),public.internal_trust_redact_text(text,uuid),
  public.trust_cleanup_assessment(uuid),public.trust_cleanup_inference(uuid),
  public.trust_export_assessment(),public.trust_export_inference(),
  public.trust_deletion_storage_manifest(uuid),public.trust_verify_storage_cleanup(uuid),
  public.trust_revoke_deletion_sessions(uuid),
  public.trust_purge_known_scopes(uuid),public.trust_export_own_data(),
  public.trust_restore_credit(uuid,uuid,text,integer),public.trust_moderation_cases() from public,anon,authenticated;
grant execute on function public.trust_export_own_data(),public.trust_restore_credit(uuid,uuid,text,integer),public.trust_moderation_cases() to authenticated;
grant execute on function public.trust_deletion_storage_manifest(uuid),public.trust_verify_storage_cleanup(uuid),
  public.trust_purge_known_scopes(uuid),public.trust_revoke_deletion_sessions(uuid) to service_role;
grant select,insert,update on public.privacy_requests,public.privacy_cleanup_receipts to service_role;
