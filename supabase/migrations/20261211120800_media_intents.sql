-- Upload intents fence account erasure against writers already outside Postgres.
-- No lease/timeout makes a live writer safe. Only that worker acknowledges that
-- its single Storage upload has finished (or was never attempted).
create table public.media_upload_intents (
 id uuid primary key,
 user_id uuid not null references public.accounts(id) on delete cascade,
 path text not null unique,
 state text not null default 'writing'
  check(state in ('writing','uncertain','registered','cleanup_pending','cleaned')),
 created_at timestamptz not null default now(),
 acknowledged_at timestamptz,
 check(path ~ ('^' || user_id::text || '/[0-9a-f-]{36}\.jpg$'))
);
create index media_upload_intents_owner_idx on public.media_upload_intents(user_id,state);
alter table public.media_upload_intents enable row level security;
revoke all on public.media_upload_intents from public,anon,authenticated,service_role;
-- Service code uses narrow RPCs, never direct intent UPDATE/DELETE.
grant select on public.media_upload_intents to service_role;

create function public.begin_profile_media_upload(p_id uuid,p_owner_id uuid,p_path text)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.accounts where id=p_owner_id and status='active'
  and mode='evaluation' and cohort='evaluation' for update;
 if not found then raise exception 'ACCOUNT_UNAVAILABLE'; end if;
 if exists(select 1 from public.privacy_requests where subject_id=p_owner_id and kind='deletion')
  then raise exception 'ACCOUNT_UNAVAILABLE'; end if;
 if (select count(*) from public.media_upload_intents where user_id=p_owner_id and state in ('writing','uncertain','cleanup_pending'))>=6
  or (select count(*) from public.media where user_id=p_owner_id and deleted_at is null)>=6
  then raise exception 'MEDIA_LIMIT'; end if;
 insert into public.media_upload_intents(id,user_id,path) values(p_id,p_owner_id,p_path);
end $$;

create or replace function public.register_profile_media(p_id uuid,p_owner_id uuid,p_path text,p_size_bytes integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.accounts where id=p_owner_id and status='active'
  and mode='evaluation' and cohort='evaluation' for update;
 if not found then raise exception 'ACCOUNT_UNAVAILABLE'; end if;
 if exists(select 1 from public.privacy_requests where subject_id=p_owner_id and kind='deletion')
  then raise exception 'ACCOUNT_UNAVAILABLE'; end if;
 perform 1 from public.media_upload_intents where id=p_id and user_id=p_owner_id
  and path=p_path and state='writing' for update;
 if not found then raise exception 'UPLOAD_INTENT_REQUIRED'; end if;
 if (select count(*) from public.media where user_id=p_owner_id)>=24
  or (select count(*) from public.media where user_id=p_owner_id and deleted_at is null)>=6
  then raise exception 'MEDIA_LIMIT'; end if;
 insert into public.media(id,user_id,path,mime_type,size_bytes)
 values(p_id,p_owner_id,p_path,'image/jpeg',p_size_bytes);
 -- Atomic registration + no-more-writes acknowledgment. This ID is never reused.
 update public.media_upload_intents set state='registered',acknowledged_at=now() where id=p_id;
end $$;

create function public.ack_profile_media_upload(p_id uuid,p_state text)
returns boolean language plpgsql security definer set search_path='' as $$
declare owner_id uuid; intent public.media_upload_intents;
begin
 select user_id into owner_id from public.media_upload_intents where id=p_id;
 if owner_id is null then return false; end if;
 perform 1 from public.accounts where id=owner_id for update;
 select * into intent from public.media_upload_intents where id=p_id for update;
 if not found then return false; end if;
 if p_state not in ('uncertain','cleanup_pending','cleaned') then raise exception 'INVALID_UPLOAD_ACK'; end if;
 -- Uncertain means the provider may still write; no ordinary ack may clear it.
 -- Explicit external reconciliation must first establish provider/worker quiescence.
 if intent.state='uncertain' then return p_state='uncertain'; end if;
 if intent.state='cleaned' then return p_state='cleaned'; end if;
 if p_state='uncertain' and intent.state<>'writing' then return false; end if;
 if p_state='cleaned' and to_regclass('storage.objects') is not null then
  if exists(select 1 from storage.objects where bucket_id='profile-media' and name=intent.path) then return false; end if;
 end if;
 -- A failed/ambiguous registration may have committed. Revoke that reference too.
 if p_state in ('cleanup_pending','cleaned') then
  update public.media set deleted_at=coalesce(deleted_at,now()) where id=p_id and user_id=owner_id;
  if p_state='cleaned' then delete from public.media where id=p_id and user_id=owner_id; end if;
 end if;
 update public.media_upload_intents set state=p_state,
  acknowledged_at=case when p_state='uncertain' then null else now() end where id=p_id;
 return true;
end $$;

-- Lock order: account before privacy job, consistent with begin-deletion/purge.
create function public.trust_media_intents_ready(p_request uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare subject uuid;
begin
 select subject_id into subject from public.privacy_requests where id=p_request and kind='deletion' and status<>'completed';
 if subject is null then return false; end if;
 perform 1 from public.accounts where id=subject for update;
 if exists(select 1 from public.accounts where id=subject and status<>'deleted') then return false; end if;
 if exists(select 1 from public.media_upload_intents where user_id=subject and state in ('writing','uncertain')) then
  delete from public.privacy_cleanup_receipts where request_id=p_request and scope='storage';
  return false;
 end if;
 return true;
end $$;

-- Retain the original manifest, adding intent-owned objects regardless of the
-- Storage owner field (service-role uploads may not populate it with the user).
alter function public.trust_deletion_storage_manifest(uuid) rename to internal_storage_manifest_before_intents;
create function public.trust_deletion_storage_manifest(p_request uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare manifest jsonb; extra jsonb; subject uuid;
begin
 manifest:=public.internal_storage_manifest_before_intents(p_request);
 if not (manifest->>'available')::boolean then return manifest; end if;
 select subject_id into subject from public.privacy_requests where id=p_request;
 select coalesce(jsonb_agg(jsonb_build_object('bucket',o.bucket_id,'name',o.name)),'[]'::jsonb)
 into extra from storage.objects o where o.bucket_id='profile-media'
  and exists(select 1 from public.media_upload_intents i where i.user_id=subject and i.path=o.name);
 return jsonb_build_object('available',true,'objects',(
  select coalesce(jsonb_agg(distinct value),'[]'::jsonb)
  from jsonb_array_elements((manifest->'objects')||extra)
 ));
end $$;

create or replace function public.trust_verify_storage_cleanup(p_request uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare manifest jsonb; subject uuid;
begin
 if not public.trust_media_intents_ready(p_request) then return false; end if;
 select subject_id into subject from public.privacy_requests where id=p_request and kind='deletion' and status<>'completed' for update;
 if subject is null then return false; end if;
 manifest:=public.trust_deletion_storage_manifest(p_request);
 if not (manifest->>'available')::boolean or jsonb_array_length(manifest->'objects')<>0 then
  delete from public.privacy_cleanup_receipts where request_id=p_request and scope='storage';
  return false;
 end if;
 update public.media_upload_intents set state='cleaned',acknowledged_at=coalesce(acknowledged_at,now())
  where user_id=subject and state in ('registered','cleanup_pending');
 delete from public.media where user_id=subject;
 insert into public.privacy_cleanup_receipts(request_id,scope) values(p_request,'storage') on conflict do nothing;
 return true;
end $$;

-- A stale/manual receipt cannot authorize Auth erasure around the state checker.
alter function public.trust_claim_deletion(uuid) rename to internal_claim_deletion_before_intents;
create function public.trust_claim_deletion(p_request uuid)
returns uuid language plpgsql security definer set search_path='' as $$
begin
 if not public.trust_verify_storage_cleanup(p_request) then return null; end if;
 return public.internal_claim_deletion_before_intents(p_request);
end $$;

alter function public.trust_finish_deletion(uuid,boolean) rename to internal_finish_deletion_before_intents;
create function public.trust_finish_deletion(p_request uuid,p_success boolean)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if p_success and not public.trust_verify_storage_cleanup(p_request) then return false; end if;
 return public.internal_finish_deletion_before_intents(p_request,p_success);
end $$;

-- FK rows survive domain purge. Auth/account deletion cascades them only after
-- the verified state, never while a stalled worker/provider may still write.
create function public.guard_media_intents_on_account_erasure()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from public.media_upload_intents where user_id=old.id and state<>'cleaned')
 then raise exception 'MEDIA_UPLOAD_CLEANUP_PENDING'; end if;
 return old;
end $$;
create trigger media_intents_erasure_guard before delete on public.accounts
 for each row execute function public.guard_media_intents_on_account_erasure();

revoke all on function public.begin_profile_media_upload(uuid,uuid,text),
 public.ack_profile_media_upload(uuid,text),public.trust_media_intents_ready(uuid),
 public.trust_deletion_storage_manifest(uuid),public.trust_claim_deletion(uuid),
 public.trust_finish_deletion(uuid,boolean),public.internal_finish_deletion_before_intents(uuid,boolean),
 public.internal_storage_manifest_before_intents(uuid),public.internal_claim_deletion_before_intents(uuid),
 public.guard_media_intents_on_account_erasure() from public,anon,authenticated,service_role;
grant execute on function public.begin_profile_media_upload(uuid,uuid,text),
 public.ack_profile_media_upload(uuid,text),public.trust_media_intents_ready(uuid),
 public.trust_deletion_storage_manifest(uuid),public.trust_claim_deletion(uuid),
 public.trust_finish_deletion(uuid,boolean) to service_role;
