-- Evaluation-only identity. Apply after infrastructure; no remote application assumed.
create extension if not exists pgcrypto with schema extensions;
create table public.regions (
  id text primary key, name text not null, country_code text not null default 'IN',
  active boolean not null default true
);
insert into public.regions(id,name) values
 ('bengaluru','Bengaluru'),('delhi-ncr','Delhi NCR'),('mumbai','Mumbai'),
 ('pune','Pune'),('hyderabad','Hyderabad'),('chennai','Chennai'),('kolkata','Kolkata');
create table public.invites (
 id uuid primary key default gen_random_uuid(),
 code_hash text not null unique check (code_hash ~ '^[a-f0-9]{64}$'),
 cohort text not null default 'evaluation' check (cohort = 'evaluation'),
 expires_at timestamptz not null, max_uses integer not null check(max_uses > 0),
 uses integer not null default 0 check(uses >= 0 and uses <= max_uses),
 created_at timestamptz not null default now()
);
create table public.accounts (
 id uuid primary key references auth.users(id) on delete cascade,
 role text not null default 'member' check(role in ('member','moderator','admin')),
 mode text not null default 'evaluation' check(mode in ('evaluation','live')),
 cohort text not null default 'evaluation',
 status text not null default 'active' check(status in ('active','suspended','deleted')),
 dob date not null,
 onboarding_complete boolean not null default false,
 discovery_state text not null default 'onboarding' check(discovery_state in ('onboarding','waiting','eligible','active','paused','exited','suspended')),
 last_active timestamptz not null default now(), profile_version integer not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index accounts_discovery_idx on public.accounts(cohort,discovery_state,last_active);
create table public.member_profiles (
 user_id uuid primary key references public.accounts(id) on delete cascade,
 display_name text not null check(length(display_name) between 1 and 60),
 city_id text not null references public.regions(id),
 bio text not null default '' check(length(bio) <= 1000),
 gender text not null check(gender in ('woman','man','nonbinary','self-described')),
 intention text not null check(intention in ('long-term','marriage','exploring')),
 avatar_seed text not null check(avatar_seed in ('sunrise','tide','grove','clay'))
);
create index profiles_city_idx on public.member_profiles(city_id);
create table public.partner_preferences (
 user_id uuid primary key references public.accounts(id) on delete cascade,
 min_age integer not null check(min_age >= 18), max_age integer not null check(max_age <= 120 and max_age >= min_age),
 genders text[] not null check(cardinality(genders) between 1 and 4 and genders <@ array['woman','man','nonbinary','self-described']::text[]),
 city_ids text[] not null check(cardinality(city_ids) between 1 and 20),
 intentions text[] not null check(cardinality(intentions) between 1 and 3 and intentions <@ array['long-term','marriage','exploring']::text[])
);
create index preferences_cities_idx on public.partner_preferences using gin(city_ids);
create table public.consents (
 user_id uuid not null references public.accounts(id) on delete cascade,
 purpose text not null check(purpose in ('terms','privacy','adult_attestation','research','sensitive_topics')),
 version text not null check(length(version) between 1 and 40),
 granted_at timestamptz not null default now(), withdrawn_at timestamptz,
 primary key(user_id,purpose,version)
);
alter table public.accounts enable row level security;
alter table public.member_profiles enable row level security;
alter table public.partner_preferences enable row level security;
alter table public.consents enable row level security;
alter table public.regions enable row level security;
alter table public.invites enable row level security;
create policy accounts_own on public.accounts for select to authenticated using(id = auth.uid());
create policy profiles_own on public.member_profiles for select to authenticated using(user_id = auth.uid());
create policy preferences_own on public.partner_preferences for select to authenticated using(user_id = auth.uid());
create policy consents_own on public.consents for select to authenticated using(user_id = auth.uid());
create policy regions_read on public.regions for select to authenticated using(active);
revoke all on public.accounts, public.member_profiles, public.partner_preferences, public.consents, public.invites, public.regions from anon, authenticated;
grant select on public.accounts, public.member_profiles, public.partner_preferences, public.consents, public.regions to authenticated;

create function public.identity_auth_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_dob date; v_invite uuid; m jsonb := new.raw_user_meta_data;
begin
 -- Auth admin seeding must also supply an invite and explicit eligibility metadata.
 if coalesce(m->>'adult_attestation','') <> 'true' or
    coalesce(m->>'terms_version','') <> '2026-12-11' or
    coalesce(m->>'privacy_version','') <> '2026-12-11' then
   raise exception 'Adult attestation and current terms/privacy consent are required';
 end if;
 begin v_dob := (m->>'dob')::date;
 exception when others then raise exception 'A valid adult date of birth is required'; end;
 if v_dob is null or v_dob > (current_date - interval '18 years')::date
    or v_dob < (current_date - interval '120 years')::date then
   raise exception 'You must be at least 18 to join';
 end if;
 update public.invites set uses = uses + 1
 where code_hash = encode(extensions.digest(coalesce(m->>'invite_code',''), 'sha256'), 'hex')
   and expires_at > now() and uses < max_uses and cohort = 'evaluation'
 returning id into v_invite;
 if v_invite is null then raise exception 'Invitation is invalid, expired or fully used'; end if;
 insert into public.accounts(id,dob) values(new.id,v_dob);
 insert into public.consents(user_id,purpose,version)
 values(new.id,'terms','2026-12-11'),(new.id,'privacy','2026-12-11'),(new.id,'adult_attestation','2026-12-11');
 -- Do not retain a plaintext invitation or DOB in user-editable Auth metadata.
 new.raw_user_meta_data := m - 'invite_code' - 'dob' - 'adult_attestation' - 'terms_version' - 'privacy_version';
 return new;
end $$;
-- The FK is deferred so validation/creation can execute before insertion.
alter table public.accounts drop constraint accounts_id_fkey;
alter table public.accounts add constraint accounts_id_fkey foreign key(id) references auth.users(id) on delete cascade deferrable initially deferred;
create trigger identity_signup before insert on auth.users for each row execute function public.identity_auth_signup();
revoke all on function public.identity_auth_signup() from public, anon, authenticated;

create function public.identity_save_profile(p_profile jsonb, p_preferences jsonb, p_version integer)
returns integer language plpgsql security definer set search_path = '' as $$
declare a public.accounts; v integer;
begin
 if not public.check_rate_limit('identity:profile',40) then raise exception 'Please wait before editing again'; end if;
 select * into a from public.accounts where id = auth.uid() for update;
 if a.id is null or a.status <> 'active' or a.mode <> 'evaluation' then raise exception 'Account unavailable'; end if;
 if a.dob > (current_date - interval '18 years')::date then raise exception 'Adult eligibility required'; end if;
 if a.profile_version <> p_version then raise exception 'Profile changed; reload before saving'; end if;
 if p_profile is not null then
   if not exists(select 1 from public.regions where id=p_profile->>'city_id' and active) then raise exception 'Choose a supported region'; end if;
   insert into public.member_profiles(user_id,display_name,city_id,bio,gender,intention,avatar_seed)
   values(a.id,trim(p_profile->>'display_name'),p_profile->>'city_id',coalesce(p_profile->>'bio',''),p_profile->>'gender',p_profile->>'intention',p_profile->>'avatar_seed')
   on conflict(user_id) do update set display_name=excluded.display_name,city_id=excluded.city_id,bio=excluded.bio,
    gender=excluded.gender,intention=excluded.intention,avatar_seed=excluded.avatar_seed;
 end if;
 if p_preferences is not null then
   if jsonb_array_length(p_preferences->'city_ids') < 1 or exists(
     select 1 from jsonb_array_elements_text(p_preferences->'city_ids') c
     where not exists(select 1 from public.regions r where r.id=c and r.active)
   ) then raise exception 'Choose supported regions'; end if;
   insert into public.partner_preferences(user_id,min_age,max_age,genders,city_ids,intentions)
   values(a.id,(p_preferences->>'min_age')::integer,(p_preferences->>'max_age')::integer,
    array(select jsonb_array_elements_text(p_preferences->'genders')),
    array(select jsonb_array_elements_text(p_preferences->'city_ids')),
    array(select jsonb_array_elements_text(p_preferences->'intentions')))
   on conflict(user_id) do update set min_age=excluded.min_age,max_age=excluded.max_age,genders=excluded.genders,
    city_ids=excluded.city_ids,intentions=excluded.intentions;
 end if;
 if not exists(select 1 from public.consents where user_id=a.id and purpose='terms' and version='2026-12-11' and withdrawn_at is null)
 or not exists(select 1 from public.consents where user_id=a.id and purpose='privacy' and version='2026-12-11' and withdrawn_at is null)
 then raise exception 'Current required consent is missing'; end if;
 update public.accounts set profile_version=profile_version+1, updated_at=now(),last_active=now(),
 onboarding_complete=exists(select 1 from public.member_profiles where user_id=a.id) and exists(select 1 from public.partner_preferences where user_id=a.id)
 where id=a.id returning profile_version into v;
 return v;
end $$;
create function public.identity_set_consent(p_purpose text,p_version text,p_granted boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
 if not public.check_rate_limit('identity:consent',40) then raise exception 'Please wait before editing consent again'; end if;
 if not exists(select 1 from public.accounts where id=auth.uid() and status='active') then raise exception 'Account unavailable'; end if;
 if p_version <> '2026-12-11' or p_purpose not in ('research','sensitive_topics') or p_granted is null then
   raise exception 'Unsupported optional consent; required consent cannot be withdrawn here';
 end if;
 insert into public.consents(user_id,purpose,version,withdrawn_at)
 values(auth.uid(),p_purpose,p_version,case when p_granted then null else now() end)
 on conflict(user_id,purpose,version) do update set
 granted_at=case when p_granted then now() else public.consents.granted_at end,
 withdrawn_at=case when p_granted then null else now() end;
end $$;
revoke all on function public.identity_save_profile(jsonb,jsonb,integer), public.identity_set_consent(text,text,boolean) from public,anon;
grant execute on function public.identity_save_profile(jsonb,jsonb,integer), public.identity_set_consent(text,text,boolean) to authenticated;
