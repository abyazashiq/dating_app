create function public.configure_demo_plan(p_name text,p_amount_paise integer,p_credits integer,p_active_days integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v integer; result public.plans;
begin
 if not exists(select 1 from public.accounts where id=auth.uid() and role='admin'
  and status='active' and mode='evaluation' and cohort='evaluation') then raise exception 'NOT_FOUND'; end if;
 if not public.check_rate_limit('admin:plan',10) then raise exception 'RATE_LIMITED'; end if;
 if length(btrim(p_name)) not between 1 and 80 or p_amount_paise not between 0 and 999900
  or p_credits not between 1 and 50 or p_active_days not between 1 and 365 then raise exception 'STALE_STATE'; end if;
 lock table public.plans in share row exclusive mode;
 select coalesce(max(version),0)+1 into v from public.plans;
 update public.plans set active=false where active;
 insert into public.plans(id,version,name,amount_paise,credits,active_days)
 values('groundwork-v'||v,v,btrim(p_name),p_amount_paise,p_credits,p_active_days) returning * into result;
 insert into public.audit_events(actor_id,action) values(auth.uid(),'demo_plan_version_created');
 return to_jsonb(result);
end $$;
revoke all on function public.configure_demo_plan(text,integer,integer,integer) from public,anon;
grant execute on function public.configure_demo_plan(text,integer,integer,integer) to authenticated;
