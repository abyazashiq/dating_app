-- A rights check performed before waiting for the account lock is not sufficient:
-- deletion can hide/purge the subject while that wait is in progress.
create or replace function public.research_set_consent(p_active boolean,p_version text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=public.privacy_require_actor();
begin
  perform 1 from public.accounts where id=u and status in ('active','suspended')
    and mode='evaluation' and cohort='evaluation' for update;
  if not found then raise exception 'account unavailable' using errcode='42501'; end if;
  if p_version is distinct from '2026-12-11' or p_active is null then
    raise exception 'invalid consent' using errcode='22023';
  end if;
  if p_active then perform public.trust_require_actor(); end if;
  if not public.check_rate_limit('identity:consent',20) then
    raise exception 'rate limited' using errcode='54000';
  end if;
  insert into public.research_consent(user_id,version,active) values(u,p_version,p_active)
    on conflict(user_id) do update set version=excluded.version,active=excluded.active,updated_at=now();
  insert into public.research_consent_history(user_id,version,active) values(u,p_version,p_active);
  return jsonb_build_object('active',p_active,'version',p_version);
end $$;
