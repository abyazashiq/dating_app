-- Owner-approved public registration: no invitation UI or database requirement.
-- Existing identities, invitation history, credits and cohorts are not rewritten.
alter table public.accounts drop constraint accounts_status_check;
alter table public.accounts add constraint accounts_status_check
 check(status in ('pending_email','active','suspended','deleted'));

create or replace function public.identity_auth_signup() returns trigger
language plpgsql security definer set search_path='' as $$
declare v_dob date; m jsonb:=coalesce(new.raw_user_meta_data,'{}'::jsonb);
begin
 if new.email is null or length(trim(new.email))=0 then
  raise exception 'An email address is required';
 end if;
 if coalesce(m->>'adult_attestation','')<>'true'
  or coalesce(m->>'terms_version','')<>'2026-12-11'
  or coalesce(m->>'privacy_version','')<>'2026-12-11' then
  raise exception 'Adult attestation and current terms/privacy consent are required';
 end if;
 if coalesce(m->>'dob','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
  raise exception 'A valid adult date of birth is required';
 end if;
 begin v_dob:=(m->>'dob')::date;
 exception when others then raise exception 'A valid adult date of birth is required'; end;
 if v_dob>(current_date-interval '18 years')::date
  or v_dob<(current_date-interval '120 years')::date then
  raise exception 'You must be at least 18 to join';
 end if;
 -- Role/mode/cohort are server-owned defaults, never metadata authority.
 -- Pending status makes existing active-only RLS/RPC guards fail closed.
 insert into public.accounts(id,dob,status) values(new.id,v_dob,
  case when new.email_confirmed_at is not null then 'active' else 'pending_email' end);
 insert into public.consents(user_id,purpose,version) values
  (new.id,'terms','2026-12-11'),(new.id,'privacy','2026-12-11'),
  (new.id,'adult_attestation','2026-12-11');
 new.raw_user_meta_data:=m-array['invite_code','dob','adult_attestation',
  'terms_version','privacy_version','role','mode','cohort','status',
  'email_verified','email_confirmed_at'];
 return new;
end $$;
revoke all on function public.identity_auth_signup() from public,anon,authenticated;

create function public.internal_sync_email_confirmation() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.email_confirmed_at is not null then
  update public.accounts set status='active',updated_at=now()
   where id=new.id and status='pending_email';
 else
  update public.accounts set status='pending_email',updated_at=now()
   where id=new.id and status='active';
 end if;
 -- Confirmation is never permission to restore moderation/deletion state.
 return new;
end $$;
revoke all on function public.internal_sync_email_confirmation() from public,anon,authenticated,service_role;
create trigger identity_email_confirmation after update of email_confirmed_at on auth.users
 for each row when(old.email_confirmed_at is distinct from new.email_confirmed_at)
 execute function public.internal_sync_email_confirmation();
