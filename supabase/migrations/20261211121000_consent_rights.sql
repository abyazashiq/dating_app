-- Rights access is deliberately NOT account_is_active() or trust_require_actor().
-- Deleted tombstones/stale JWTs remain denied, including through these helpers.
create function public.privacy_require_actor()
returns uuid language plpgsql stable security definer set search_path='' as $$
begin
  if not exists(select 1 from public.accounts where id=auth.uid()
    and status in ('active','suspended') and mode='evaluation' and cohort='evaluation') then
    raise exception 'account unavailable' using errcode='42501';
  end if;
  return auth.uid();
end $$;
create function public.privacy_own_actor()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=public.privacy_require_actor();
begin
  return (select jsonb_build_object('id',id,'role',role,'mode',mode,'cohort',cohort,'status',status)
    from public.accounts where id=u);
end $$;

-- Preserve the exact integrated export/redaction implementation, changing only
-- its entry guard. No shared/dating guard or underlying table policy is relaxed.
do $$
declare signature text; definition text;
begin
  foreach signature in array array['public.trust_export_own_data()','public.trust_record_export()'] loop
    definition:=pg_get_functiondef(signature::regprocedure);
    if position('public.trust_require_actor()' in definition)=0 then
      raise exception 'Unexpected export guard in %',signature;
    end if;
    execute replace(definition,'public.trust_require_actor()','public.privacy_require_actor()');
  end loop;
  definition:=pg_get_functiondef('public.trust_begin_deletion(uuid)'::regprocedure);
  if position('status in (''active'',''deleted'')' in definition)=0 then
    raise exception 'Unexpected deletion guard';
  end if;
  execute replace(definition,'status in (''active'',''deleted'')','status in (''active'',''suspended'',''deleted'')');
end $$;

-- Existing research authority wins over legacy identity records: never resurrect
-- an opt-in after a withdrawal recorded in the real research store.
insert into public.research_consent(user_id,version,active,updated_at)
select user_id,version,withdrawn_at is null,coalesce(withdrawn_at,granted_at)
from public.consents where purpose='research'
on conflict(user_id) do nothing;
insert into public.research_consent_history(user_id,version,active,created_at)
select user_id,version,withdrawn_at is null,coalesce(withdrawn_at,granted_at)
from public.consents where purpose='research';
delete from public.consents where purpose='research';
-- Broad permission was never the pack authority. Retire it, not the pack data.
update public.consents set withdrawn_at=coalesce(withdrawn_at,now()) where purpose='sensitive_topics';

create or replace function public.research_set_consent(p_active boolean,p_version text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=public.privacy_require_actor();
begin
  perform 1 from public.accounts where id=u for update;
  if p_version is distinct from '2026-12-11' or p_active is null then
    raise exception 'invalid consent' using errcode='22023';
  end if;
  -- Suspension permits withdrawal, not new processing consent.
  if p_active then perform public.trust_require_actor(); end if;
  if not public.check_rate_limit('identity:consent',20) then
    raise exception 'rate limited' using errcode='54000';
  end if;
  insert into public.research_consent(user_id,version,active) values(u,p_version,p_active)
    on conflict(user_id) do update set version=excluded.version,active=excluded.active,updated_at=now();
  insert into public.research_consent_history(user_id,version,active) values(u,p_version,p_active);
  return jsonb_build_object('active',p_active,'version',p_version);
end $$;
create or replace function public.identity_set_consent(p_purpose text,p_version text,p_granted boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform public.privacy_require_actor();
  if p_purpose is distinct from 'research' then
    raise exception 'Use the specific assessment pack consent controls' using errcode='22023';
  end if;
  perform public.research_set_consent(p_granted,p_version);
end $$;
create function public.privacy_research_consent()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=public.privacy_require_actor();
begin
  return jsonb_build_object('current',coalesce((
    select to_jsonb(c)-'user_id' from public.research_consent c where user_id=u),
    jsonb_build_object('active',false,'version','2026-12-11','updated_at',null)),
    'history',(select coalesce(jsonb_agg(to_jsonb(h)-'user_id' order by created_at desc,id),'[]'::jsonb)
      from public.research_consent_history h where user_id=u));
end $$;
-- Owner policies still apply. Only these two consent tables gain rights access.
drop policy active_account_only on public.research_consent;
drop policy active_account_only on public.research_consent_history;
create policy rights_account_only on public.research_consent as restrictive for select to authenticated
  using(user_id=auth.uid() and public.privacy_own_actor() is not null);
create policy rights_account_only on public.research_consent_history as restrictive for select to authenticated
  using(user_id=auth.uid() and public.privacy_own_actor() is not null);
create policy rights_account_only on public.privacy_requests as restrictive for select to authenticated
  using(subject_id=auth.uid() and public.privacy_own_actor() is not null);
create function public.privacy_own_requests()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=public.privacy_require_actor();
begin
  return (select coalesce(jsonb_agg(to_jsonb(r) order by created_at desc),'[]'::jsonb) from (
    select id,kind,status,last_error_code,created_at,next_attempt_at,completed_at
    from public.privacy_requests where subject_id=u order by created_at desc limit 100) r);
end $$;

-- No private profile, upload paths or Auth IDs in the admin work list.
create function public.privacy_admin_deletions(p_request uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=public.trust_require_actor(true);
begin
  if not exists(select 1 from public.accounts where id=u and role='admin') then
    raise exception 'administrator required' using errcode='42501';
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
    'id',r.id,'status',r.status,'attempts',r.attempts,'lastError',r.last_error_code,
    'createdAt',r.created_at,'nextAttemptAt',r.next_attempt_at,
    'missingScopes',(select coalesce(jsonb_agg(s),'[]'::jsonb) from unnest(
      array['identity','assessment','inference','matching','membership','connections','games','chat','storage','research','sessions']) s
      where not exists(select 1 from public.privacy_cleanup_receipts c where c.request_id=r.id and c.scope=s)),
    'uncertainUploads',(select count(*) from public.media_upload_intents i
      where i.user_id=r.subject_id and i.state in ('writing','uncertain'))
  ) order by r.created_at),'[]'::jsonb) from (
    select * from public.privacy_requests where kind='deletion'
      and ((p_request is null and status<>'completed') or id=p_request)
    order by created_at limit 100) r);
end $$;
revoke all on function public.privacy_require_actor(),public.privacy_own_actor(),
  public.privacy_research_consent(),public.privacy_own_requests(),public.privacy_admin_deletions(uuid)
  from public,anon,authenticated;
grant execute on function public.privacy_own_actor(),public.privacy_research_consent(),
  public.privacy_own_requests(),public.privacy_admin_deletions(uuid) to authenticated;

-- Explicit operator action, not a scheduler or a promise of automatic expiry.
-- Failed/uncertain deletion work and active safety restrictions are NEVER purged.
create function public.privacy_admin_retention()
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=public.trust_require_actor(true); jobs integer; logs integer; cases integer; ids uuid[];
begin
  if not exists(select 1 from public.accounts where id=u and role='admin') then
    raise exception 'administrator required' using errcode='42501';
  end if;
  perform public.internal_trust_limit('moderate',5);
  delete from public.privacy_requests where id in (
    select id from public.privacy_requests where status='completed'
      and completed_at<now()-interval '30 days' order by completed_at limit 500);
  get diagnostics jobs=row_count;
  delete from public.audit_events where id in (
    select id from public.audit_events where created_at<now()-interval '30 days'
      order by created_at limit 500);
  get diagnostics logs=row_count;
  select array_agg(id) into ids from (
    select r.id from public.reports r where r.status='resolved'
      and r.updated_at<now()-interval '90 days'
      and not exists(select 1 from public.trust_restrictions t where t.report_id=r.id)
    order by r.updated_at limit 500 for update) q;
  delete from public.moderation_actions where report_id=any(ids);
  delete from public.reports where id=any(ids);
  get diagnostics cases=row_count;
  insert into public.audit_events(actor_id,action) values(u,'privacy.retention_batch');
  return jsonb_build_object('completedRequestsRemoved',jobs,'auditEventsRemoved',logs,
    'resolvedCasesRemoved',cases,'limitPerScope',500);
end $$;
revoke all on function public.privacy_admin_retention() from public,anon,authenticated;
grant execute on function public.privacy_admin_retention() to authenticated;
