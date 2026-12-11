-- Authenticated streams only: no public bucket, object policies or signed URLs.
alter table public.media add column deleted_at timestamptz;
create index media_owner_created_idx on public.media(user_id,created_at desc);
alter table public.media add constraint media_owner_path
 check(path ~ ('^' || user_id::text || '/[0-9a-f-]{36}\.jpg$'));

create function public.can_view_profile_media(p_owner_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(
  select 1 from public.accounts viewer join public.accounts owner on owner.id=p_owner_id
  where viewer.id=auth.uid() and viewer.status='active' and owner.status='active'
  and viewer.mode='evaluation' and owner.mode=viewer.mode
  and viewer.cohort='evaluation' and owner.cohort=viewer.cohort
  and (
   viewer.id=owner.id or (
    viewer.role='member' and owner.role='member'
    and not exists(select 1 from public.blocks b where
     (b.blocker_id=viewer.id and b.blocked_id=owner.id) or
     (b.blocker_id=owner.id and b.blocked_id=viewer.id))
    and not exists(select 1 from public.trust_restrictions t where t.user_id in(viewer.id,owner.id))
    and (
     exists(select 1 from public.connections c
      join public.connection_members vm on vm.connection_id=c.id and vm.user_id=viewer.id
      join public.connection_members om on om.connection_id=c.id and om.user_id=owner.id
      where c.user_low=least(viewer.id,owner.id) and c.user_high=greatest(viewer.id,owner.id)
      and c.cohort=viewer.cohort and c.state in ('reserved','qualified')
      and public.can_access_connection(c.id,true))
     or (
      public.internal_active_membership(viewer.id)
      and public.internal_pair_eligible(viewer.id,owner.id,true)
      and exists(select 1 from public.recommendations r
       where r.user_id=viewer.id and r.candidate_id=owner.id
       and r.status in ('open','interested') and r.expires_at>now()
       and (r.profile_versions->>'viewer')::integer=viewer.profile_version
       and (r.profile_versions->>'candidate')::integer=owner.profile_version)
     )
    )
   )
  )
 );
$$;
revoke all on function public.can_view_profile_media(uuid) from public,anon;
grant execute on function public.can_view_profile_media(uuid) to authenticated;

-- Server-only registration serializes the six-photo limit and rejects removed owners.
create function public.register_profile_media(p_id uuid,p_owner_id uuid,p_path text,p_size_bytes integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.accounts where id=p_owner_id and status='active'
  and mode='evaluation' and cohort='evaluation' for update;
 if not found then raise exception 'ACCOUNT_UNAVAILABLE'; end if;
 if (select count(*) from public.media where user_id=p_owner_id)>=24
 or (select count(*) from public.media where user_id=p_owner_id and deleted_at is null)>=6
 then raise exception 'MEDIA_LIMIT'; end if;
 insert into public.media(id,user_id,path,mime_type,size_bytes)
 values(p_id,p_owner_id,p_path,'image/jpeg',p_size_bytes);
end $$;
revoke all on function public.register_profile_media(uuid,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.register_profile_media(uuid,uuid,text,integer) to service_role;
-- Metadata and paths remain server-only, including revoked rows retained for retries.
revoke all on public.media from anon,authenticated;
grant all on public.media to service_role;

do $$
begin
 if to_regclass('storage.buckets') is not null and to_regclass('storage.objects') is not null then
  insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('profile-media','profile-media',false,5242880,array['image/jpeg'])
  on conflict(id) do update set public=false,file_size_limit=5242880,allowed_mime_types=array['image/jpeg'];
  -- Restrictive policies also deny access if another broad permissive policy exists.
  execute 'create policy profile_media_server_only on storage.objects as restrictive for all to anon,authenticated using(bucket_id <> ''profile-media'') with check(bucket_id <> ''profile-media'')';
 end if;
end $$;
