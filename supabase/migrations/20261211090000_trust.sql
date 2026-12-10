-- Depends on M01 accounts. Pair/lifecycle consumers must call the gates below.
create table public.blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.accounts(id) on delete cascade,
  blocked_id uuid not null references public.accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(blocker_id,blocked_id), check(blocker_id <> blocked_id)
);
create index blocks_reverse_idx on public.blocks(blocked_id,blocker_id);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.accounts(id) on delete set null,
  target_id uuid references public.accounts(id) on delete set null,
  cohort text not null,
  category text not null check(category in ('harassment','scam','impersonation','unsafe_behavior','underage_concern','inappropriate_content','other')),
  notes text not null default '' check(length(notes)<=1000),
  evidence text not null default '' check(length(evidence)<=1000),
  status text not null default 'open' check(status in ('open','in_review','resolved')),
  severity text not null default 'standard' check(severity in ('standard','urgent')),
  assigned_to uuid references public.accounts(id) on delete set null,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reports_queue_idx on public.reports(cohort,status,severity,created_at);
create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete restrict,
  actor_id uuid references public.accounts(id) on delete set null,
  action text not null check(action in ('review','warn','restrict','suspend','restore','dismiss')),
  reason text not null check(length(reason) between 10 and 1000),
  created_at timestamptz not null default now()
);
create index moderation_report_idx on public.moderation_actions(report_id,created_at);
create table public.trust_restrictions (
  user_id uuid primary key references public.accounts(id) on delete cascade,
  report_id uuid not null references public.reports(id) on delete restrict,
  created_at timestamptz not null default now()
);
create table public.privacy_requests (
  id uuid primary key default gen_random_uuid(),
  -- Deliberately survives Auth/account erasure as a minimal job receipt.
  subject_id uuid not null,
  kind text not null check(kind in ('export','deletion')),
  status text not null default 'pending' check(status in ('pending','processing','blocked','completed')),
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  cleanup_verified_at timestamptz,
  auth_deleted_at timestamptz,
  last_error_code text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create unique index privacy_one_deletion_idx on public.privacy_requests(subject_id) where kind='deletion';
create index privacy_retry_idx on public.privacy_requests(status,next_attempt_at);
create table public.trust_settings (
  user_id uuid primary key references public.accounts(id) on delete cascade,
  notifications_enabled boolean not null default true,
  focus_mode boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.trust_settings enable row level security;
revoke all on public.trust_settings from anon,authenticated;
grant select on public.trust_settings to authenticated;
create policy trust_settings_own on public.trust_settings for select to authenticated using(user_id=auth.uid());
-- Primary integration marks these only after each domain has actually cleaned up.
create table public.privacy_cleanup_receipts (
  request_id uuid not null references public.privacy_requests(id) on delete cascade,
  scope text not null check(scope in ('identity','assessment','inference','matching','membership','connections','games','chat','storage','research','sessions')),
  verified_at timestamptz not null default now(),
  primary key(request_id,scope)
);
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.trust_restrictions enable row level security;
alter table public.privacy_requests enable row level security;
alter table public.privacy_cleanup_receipts enable row level security;
revoke all on public.blocks,public.reports,public.moderation_actions,public.trust_restrictions,public.privacy_requests,public.privacy_cleanup_receipts from anon,authenticated;
grant select on public.blocks,public.reports,public.privacy_requests to authenticated;
create policy blocks_own on public.blocks for select to authenticated using(blocker_id=auth.uid());
create policy reports_own on public.reports for select to authenticated using(reporter_id=auth.uid());
create policy privacy_own on public.privacy_requests for select to authenticated using(subject_id=auth.uid());

create function public.trust_require_actor(p_staff boolean default false)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_id uuid;
begin
  select id into v_id from public.accounts where id=auth.uid() and status='active'
    and mode='evaluation' and cohort='evaluation'
    and (not p_staff or role in ('moderator','admin'));
  if v_id is null then raise exception 'not authorized' using errcode='42501'; end if;
  if not public.check_rate_limit('trust-rpc',40) then
    raise exception 'rate limit reached' using errcode='54000';
  end if;
  return v_id;
end $$;

create function public.trust_actor_can_interact(p_user uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select auth.uid()=p_user and exists(
    select 1 from public.accounts a where a.id=p_user and a.status='active'
      and a.discovery_state not in ('exited','suspended')
      and not exists(select 1 from public.trust_restrictions r where r.user_id=a.id)
  )
$$;
create function public.trust_pair_allowed(p_a uuid,p_b uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select coalesce(auth.uid() in (p_a,p_b) and p_a<>p_b and exists(
    select 1 from public.accounts a join public.accounts b on b.id=p_b
    where a.id=p_a and a.status='active' and b.status='active'
      and a.cohort=b.cohort and a.mode=b.mode
      and a.discovery_state not in ('exited','suspended')
      and b.discovery_state not in ('exited','suspended')
      and not exists(select 1 from public.blocks x where
        (x.blocker_id=p_a and x.blocked_id=p_b) or (x.blocker_id=p_b and x.blocked_id=p_a))
      and not exists(select 1 from public.trust_restrictions r where r.user_id in (p_a,p_b))
  ),false)
$$;
create function public.trust_block(p_target uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_actor uuid:=public.trust_require_actor(); v_id uuid;
begin
  if p_target=v_actor or not exists(select 1 from public.accounts a join public.accounts b
    on b.id=p_target where a.id=v_actor and a.cohort=b.cohort and a.mode=b.mode and b.status<>'deleted')
    then raise exception 'target unavailable' using errcode='22023'; end if;
  insert into public.blocks(blocker_id,blocked_id) values(v_actor,p_target)
    on conflict(blocker_id,blocked_id) do update set blocker_id=excluded.blocker_id returning id into v_id;
  insert into public.outbox(event_key,category,entity_id) values('block:'||v_id,'trust.blocked',v_id)
    on conflict(event_key) do nothing;
  return v_id;
end $$;
create function public.trust_update_settings(p_notifications boolean,p_focus boolean,p_pause boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_actor uuid:=public.trust_require_actor();
begin
  if p_notifications is null or p_focus is null then raise exception 'invalid settings' using errcode='22023'; end if;
  insert into public.trust_settings(user_id,notifications_enabled,focus_mode) values(v_actor,p_notifications,p_focus)
    on conflict(user_id) do update set notifications_enabled=excluded.notifications_enabled,
      focus_mode=excluded.focus_mode,updated_at=now();
  if p_pause then
    update public.accounts set discovery_state='paused' where id=v_actor;
    insert into public.outbox(event_key,category,entity_id)
      values('pause:'||gen_random_uuid(),'trust.paused',v_actor);
  end if;
  return true;
end $$;
create function public.trust_unblock(p_target uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_actor uuid:=public.trust_require_actor();
begin
  delete from public.blocks where blocker_id=v_actor and blocked_id=p_target;
  -- Does not reopen closed connections or remove the other person's block.
  return true;
end $$;
create function public.trust_report(p_target uuid,p_category text,p_notes text default '',p_evidence text default '')
returns uuid language plpgsql security definer set search_path='' as $$
declare v_actor uuid:=public.trust_require_actor(); v_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(v_actor::text,9000));
  if p_target=v_actor or not exists(select 1 from public.accounts a join public.accounts b
    on b.id=p_target where a.id=v_actor and a.cohort=b.cohort and a.mode=b.mode)
    then raise exception 'target unavailable' using errcode='22023'; end if;
  if (select count(*) from public.reports where reporter_id=v_actor and created_at>now()-interval '1 day')>=10
    then raise exception 'report limit reached' using errcode='54000'; end if;
  insert into public.reports(reporter_id,target_id,cohort,category,notes,evidence,severity)
    values(v_actor,p_target,'evaluation',p_category,p_notes,p_evidence,
      case when p_category in ('underage_concern','unsafe_behavior') then 'urgent' else 'standard' end)
    returning id into v_id;
  return v_id;
end $$;
create function public.trust_report_queue()
returns setof public.reports language plpgsql security definer set search_path='' as $$
begin
  perform public.trust_require_actor(true);
  return query select * from public.reports where cohort='evaluation'
    order by (severity='urgent') desc,created_at desc limit 100;
end $$;
create function public.trust_moderate(p_report uuid,p_action text,p_reason text,p_version integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_actor uuid:=public.trust_require_actor(true); v_case public.reports; v_status text;
begin
  select * into v_case from public.reports where id=p_report and cohort='evaluation' for update;
  if not found then raise exception 'case unavailable' using errcode='22023'; end if;
  if v_case.version<>p_version then raise exception 'case changed' using errcode='40001'; end if;
  if p_action not in ('review','warn','restrict','suspend','restore','dismiss')
    or length(trim(p_reason)) not between 10 and 1000 then
    raise exception 'invalid action' using errcode='22023'; end if;
  if p_action in ('restrict','suspend','restore') then
    -- Moderation cannot promote roles or restrict privileged accounts.
    perform 1 from public.accounts where id=v_case.target_id and role='member'
      and status<>'deleted' and cohort=v_case.cohort for update;
    if not found then raise exception 'target unavailable' using errcode='42501'; end if;
    if p_action='restrict' then
      insert into public.trust_restrictions(user_id,report_id) values(v_case.target_id,p_report)
        on conflict(user_id) do update set report_id=excluded.report_id;
    elsif p_action='suspend' then
      update public.accounts set status='suspended',discovery_state='suspended' where id=v_case.target_id;
    else
      delete from public.trust_restrictions where user_id=v_case.target_id;
      update public.accounts set status='active',discovery_state='paused' where id=v_case.target_id;
    end if;
  end if;
  insert into public.moderation_actions(report_id,actor_id,action,reason)
    values(p_report,v_actor,p_action,trim(p_reason));
  v_status:=case when p_action='review' then 'in_review' else 'resolved' end;
  update public.reports set status=v_status,assigned_to=v_actor,version=version+1,updated_at=now()
    where id=p_report;
  insert into public.audit_events(actor_id,action,entity_id) values(v_actor,'moderation.'||p_action,p_report);
  insert into public.outbox(event_key,category,entity_id)
    values('moderation:'||p_report||':'||(p_version+1),'trust.moderated',p_report);
  return jsonb_build_object('id',p_report,'status',v_status,'version',p_version+1);
end $$;
-- Service path must pass a verified subject, not rely on a service-role auth.uid().
create function public.trust_begin_deletion(p_subject uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_id uuid;
begin
  perform 1 from public.accounts where id=p_subject and status='active'
    and mode='evaluation' and cohort='evaluation' for update;
  if not found then raise exception 'account unavailable' using errcode='42501'; end if;
  insert into public.privacy_requests(subject_id,kind,status,last_error_code)
    values(p_subject,'deletion','blocked','CLEANUP_INTEGRATION_REQUIRED')
    on conflict(subject_id) where kind='deletion' do update set subject_id=excluded.subject_id returning id into v_id;
  update public.accounts set status='deleted',discovery_state='exited' where id=p_subject;
  insert into public.audit_events(actor_id,action,entity_id) values(p_subject,'privacy.deletion_requested',v_id);
  insert into public.outbox(event_key,category,entity_id) values('deletion:'||v_id,'privacy.deletion',v_id)
    on conflict(event_key) do nothing;
  return v_id;
end $$;
create function public.trust_record_export()
returns uuid language plpgsql security definer set search_path='' as $$
declare v_actor uuid:=public.trust_require_actor(); v_id uuid;
begin
  insert into public.privacy_requests(subject_id,kind,status,last_error_code)
    values(v_actor,'export','blocked','PARTIAL_EXPORT') returning id into v_id;
  return v_id;
end $$;
create function public.trust_claim_deletion(p_request uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_request public.privacy_requests;
begin
  select * into v_request from public.privacy_requests where id=p_request and kind='deletion' for update;
  if not found or v_request.status='completed' or v_request.next_attempt_at>now() then return null; end if;
  if (select count(*) from public.privacy_cleanup_receipts where request_id=p_request)<>11 then
    update public.privacy_requests set status='blocked',last_error_code='CLEANUP_INTEGRATION_REQUIRED',
      next_attempt_at=now()+interval '1 hour' where id=p_request;
    return null;
  end if;
  update public.privacy_requests set status='processing',attempts=attempts+1,cleanup_verified_at=now(),
    next_attempt_at=now()+interval '15 minutes',last_error_code=null where id=p_request;
  return v_request.subject_id;
end $$;
create function public.trust_authorize_deletion_retry(p_request uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_actor uuid:=public.trust_require_actor(true);
begin
  if not exists(select 1 from public.accounts where id=v_actor and role='admin')
    or not exists(select 1 from public.privacy_requests where id=p_request and kind='deletion') then
    raise exception 'not authorized' using errcode='42501';
  end if;
  insert into public.audit_events(actor_id,action,entity_id) values(v_actor,'privacy.deletion_retry',p_request);
  return true;
end $$;
create function public.trust_finish_deletion(p_request uuid,p_success boolean)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  update public.privacy_requests set
    status=case when p_success then 'completed' else 'blocked' end,
    auth_deleted_at=case when p_success then now() end,
    completed_at=case when p_success then now() end,
    last_error_code=case when p_success then null else 'AUTH_DELETE_RETRY' end,
    next_attempt_at=now()+interval '1 hour'
    where id=p_request and status='processing' and cleanup_verified_at is not null;
  return found;
end $$;

revoke all on function public.trust_require_actor(boolean),public.trust_actor_can_interact(uuid),
  public.trust_pair_allowed(uuid,uuid),public.trust_block(uuid),public.trust_unblock(uuid),
  public.trust_report(uuid,text,text,text),public.trust_report_queue(),
  public.trust_update_settings(boolean,boolean,boolean),
  public.trust_authorize_deletion_retry(uuid),
  public.trust_record_export(),
  public.trust_moderate(uuid,text,text,integer),public.trust_begin_deletion(uuid),
  public.trust_claim_deletion(uuid),public.trust_finish_deletion(uuid,boolean) from public,anon,authenticated;
grant execute on function public.trust_actor_can_interact(uuid),public.trust_pair_allowed(uuid,uuid),
  public.trust_block(uuid),public.trust_unblock(uuid),public.trust_report(uuid,text,text,text),
  public.trust_update_settings(boolean,boolean,boolean),
  public.trust_authorize_deletion_retry(uuid),
  public.trust_record_export(),
  public.trust_report_queue(),public.trust_moderate(uuid,text,text,integer) to authenticated;
grant execute on function public.trust_begin_deletion(uuid),public.trust_claim_deletion(uuid),
  public.trust_finish_deletion(uuid,boolean) to service_role;
