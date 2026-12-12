-- F02 requirements committed at a96f8fb. Forward-only; no remote application.
-- Existing supply/discovery/interest/media guards use this single authority.
create or replace function public.matching_model_version()
returns text language sql immutable set search_path='' as $$ select 'mutual-v5'::text $$;
alter table public.matching_scores alter column model_version set default 'mutual-v5';
alter table public.recommendations alter column model_version set default 'mutual-v5';

create function public.internal_valid_arrangements(p jsonb)
returns boolean language plpgsql immutable set search_path='' as $$
declare k text; options jsonb; item jsonb; allowed text[]; first_date date; last_date date;
begin
 if p is null or jsonb_typeof(p)<>'object' or p->'schemaVersion' is distinct from '1'::jsonb
   or (select count(*) from jsonb_object_keys(p))<>4
   or not (p ?& array['schemaVersion','household','finances','relocation']) then return false; end if;
 foreach k in array array['household','finances','relocation'] loop
  options:=p->k;
  if options='null'::jsonb then continue; end if;
  if jsonb_typeof(options)<>'array' then return false; end if;
  if jsonb_array_length(options)>(case when k='relocation' then 3 else 2 end) then return false; end if;
  if k='relocation' then
   if (select count(distinct v->>'cityId') from jsonb_array_elements(options) v)<>jsonb_array_length(options) then return false; end if;
   for item in select value from jsonb_array_elements(options) loop
    if jsonb_typeof(item)<>'object' or (select count(*) from jsonb_object_keys(item))<>3
     or not(item ?& array['cityId','earliest','latest'])
     or jsonb_typeof(item->'cityId')<>'string'
     or not(item->>'cityId'=any(array['bengaluru','delhi-ncr','mumbai','pune','hyderabad','chennai','kolkata']))
     or jsonb_typeof(item->'earliest')<>'string' or jsonb_typeof(item->'latest')<>'string'
     or item->>'earliest' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
     or item->>'latest' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then return false; end if;
    first_date:=(item->>'earliest')::date; last_date:=(item->>'latest')::date;
    if first_date>last_date or to_char(first_date,'YYYY-MM-DD')<>item->>'earliest'
      or to_char(last_date,'YYYY-MM-DD')<>item->>'latest' then return false; end if;
   end loop;
  else
   allowed:=case when k='household' then array['equal_protected_careers','outsourced_protected_careers']
     else array['separate_discretionary_shared_bills','joint_budget_personal_allowances'] end;
   if (select count(distinct v) from jsonb_array_elements(options) v)<>jsonb_array_length(options) then return false; end if;
   for item in select value from jsonb_array_elements(options) loop
    if jsonb_typeof(item)<>'string' or not((item #>> '{}')=any(allowed)) then return false; end if;
   end loop;
  end if;
 end loop;
 return true;
exception when invalid_datetime_format or datetime_field_overflow then return false;
end $$;
revoke all on function public.internal_valid_arrangements(jsonb) from public,anon,authenticated;

create table public.matching_arrangements (
 user_id uuid primary key references public.accounts(id) on delete cascade,
 declarations jsonb not null check(public.internal_valid_arrangements(declarations)),
 updated_at timestamptz not null default now()
);
alter table public.matching_arrangements enable row level security;
revoke all on public.matching_arrangements from public,anon,authenticated,service_role;
grant select on public.matching_arrangements to authenticated,service_role;
create policy own_active_arrangements on public.matching_arrangements for select to authenticated
 using(user_id=(select auth.uid()) and (select public.account_is_active()));
-- No direct client writes, even by the owner: version advancement must be atomic.

create function public.get_own_arrangements()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=public.privacy_require_actor(); result jsonb;
begin
 select jsonb_build_object('profileVersion',a.profile_version,'declarations',
  coalesce(d.declarations,'{"schemaVersion":1,"household":null,"finances":null,"relocation":null}'::jsonb))
 into result from public.accounts a left join public.matching_arrangements d on d.user_id=a.id where a.id=u;
 return result;
end $$;
revoke all on function public.get_own_arrangements() from public,anon,authenticated;
grant execute on function public.get_own_arrangements() to authenticated;

create function public.set_own_arrangements(p_declarations jsonb,p_version integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); v integer;
begin
 -- Same account lock as assessment/profile/deletion; recheck eligibility UNDER it.
 select profile_version into v from public.accounts where id=u
  and status='active' and mode='evaluation' and cohort='evaluation' for update;
 if not found then raise exception 'NOT_FOUND'; end if;
 if not public.check_rate_limit('identity:profile',20) then raise exception 'RATE_LIMITED'; end if;
 if p_version is null or p_version<>v then raise exception 'STALE_STATE'; end if;
 if not public.internal_valid_arrangements(p_declarations) then raise exception 'INVALID_ARRANGEMENTS' using errcode='22023'; end if;
 insert into public.matching_arrangements(user_id,declarations) values(u,p_declarations)
 on conflict(user_id) do update set declarations=excluded.declarations,updated_at=now();
 update public.accounts set profile_version=v+1,updated_at=now() where id=u;
 insert into public.assessment_events(user_id,profile_version) values(u,v+1);
 return public.get_own_arrangements();
end $$;
revoke all on function public.set_own_arrangements(jsonb,integer) from public,anon,authenticated;
grant execute on function public.set_own_arrangements(jsonb,integer) to authenticated;

-- Tombstone deletion does not delete accounts immediately: cascade alone is not
-- sufficient. Purge declarations at the first hidden/deleted transition as well.
create function public.internal_erase_arrangements()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.status='deleted' then delete from public.matching_arrangements where user_id=new.id; end if;
 return new;
end $$;
revoke all on function public.internal_erase_arrangements() from public,anon,authenticated;
create trigger erase_arrangements_on_deletion after update of status on public.accounts
 for each row when(new.status='deleted') execute function public.internal_erase_arrangements();

-- Preserve the existing reviewed/redacted rights export and add only the
-- authenticated subject's declarations, including suspended-account rights.
alter function public.trust_export_own_data() rename to internal_export_before_arrangements;
revoke all on function public.internal_export_before_arrangements() from public,anon,authenticated,service_role;
create function public.trust_export_own_data()
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb; own jsonb;
begin
 result:=public.internal_export_before_arrangements();
 own:=public.get_own_arrangements();
 return result||jsonb_build_object('matchingArrangements',own->'declarations');
end $$;
revoke all on function public.trust_export_own_data() from public,anon,authenticated;
grant execute on function public.trust_export_own_data() to authenticated;
