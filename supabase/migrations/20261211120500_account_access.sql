-- Defense in depth: existing JWTs cannot read private rows after account removal.
create function public.account_is_active()
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.accounts where id=auth.uid() and status='active'
  and mode='evaluation' and cohort='evaluation');
$$;
revoke all on function public.account_is_active() from public,anon;
grant execute on function public.account_is_active() to authenticated;
do $$ declare t text; begin
 foreach t in array array[
  'accounts','member_profiles','partner_preferences','consents',
  'assessment_sessions','assessment_response_revisions','assessment_evidence',
  'assessment_operations','assessment_events','assessment_topic_consents',
  'feature_states','feature_corrections','reflections',
  'orders','payments','memberships','credit_entries','credit_reservations',
  'connections','connection_members','qualification_confirmations','outcomes',
  'game_sessions','game_participants','game_rounds','game_answers','game_reflections','game_requests',
  'messages','notifications','media','blocks','reports','trust_settings',
  'research_consent','research_consent_history','metric_events'
 ] loop
  if to_regclass('public.'||t) is not null then
   execute format('create policy active_account_only on public.%I as restrictive for select to authenticated using(public.account_is_active())',t);
  end if;
 end loop;
end $$;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

create function public.touch_activity()
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not public.account_is_active() then raise exception 'NOT_FOUND'; end if;
 if not public.check_rate_limit('account:activity',12) then raise exception 'RATE_LIMITED'; end if;
 update public.accounts set last_active=now() where id=auth.uid();
 return true;
end $$;
revoke all on function public.touch_activity() from public,anon;
grant execute on function public.touch_activity() to authenticated;
