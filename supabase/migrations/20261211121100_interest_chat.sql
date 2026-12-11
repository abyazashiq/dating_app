-- Incoming interests remain invisible: no table grants/policies are added.
-- Only the sender's opaque interest/recommendation IDs leave this projection.
create function public.list_outgoing_interests()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not public.internal_account_active(auth.uid()) then raise exception 'NOT_FOUND'; end if;
 select coalesce(jsonb_agg(item order by created_at desc,id),'[]'::jsonb) into result
 from (
  select i.id,i.created_at,jsonb_build_object(
   'id',i.id,'recommendationId',i.recommendation_id,'createdAt',i.created_at,
   'expiresAt',r.expires_at,
   'displayName',case when i.status='pending' and r.status='interested'
     and r.expires_at>now() and r.model_version='mutual-v2'
     and (r.profile_versions->>'viewer')::integer=a.profile_version
     and (r.profile_versions->>'candidate')::integer=b.profile_version
     and public.internal_pair_eligible(i.user_id,i.target_id,true)
    then p.display_name else null end,
   'status',case
    when i.status<>'pending' then i.status
    when r.id is null or r.expires_at<=now() then 'expired'
    when r.status<>'interested' or r.model_version<>'mutual-v2'
     or (r.profile_versions->>'viewer')::integer<>a.profile_version
     or (r.profile_versions->>'candidate')::integer<>b.profile_version
     or not public.internal_pair_eligible(i.user_id,i.target_id,true) then 'stale'
    else 'pending' end
  ) as item
  from public.interests i
  join public.accounts a on a.id=i.user_id
  join public.accounts b on b.id=i.target_id
  left join public.member_profiles p on p.user_id=i.target_id
  left join public.recommendations r on r.id=i.recommendation_id
  where i.user_id=auth.uid() and i.status in ('pending','withdrawn','expired')
  order by i.created_at desc,i.id limit 100
 ) own;
 return result;
end $$;
revoke all on function public.list_outgoing_interests() from public,anon;
grant execute on function public.list_outgoing_interests() to authenticated;

create function public.withdraw_interest(p_interest_id uuid,p_recommendation_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); target uuid; i public.interests; expiry timestamptz;
begin
 if not public.internal_account_active(u) then raise exception 'NOT_FOUND'; end if;
 if not public.check_rate_limit('connections:interest',20) then raise exception 'RATE_LIMITED'; end if;
 select target_id into target from public.interests where id=p_interest_id and user_id=u;
 if target is null then raise exception 'NOT_FOUND'; end if;
 -- Same account -> recommendation -> interest order as respond_recommendation.
 -- Acceptance winning first is returned, never undone or released by withdrawal.
 perform 1 from public.accounts where id in(u,target) order by id for update;
 select * into i from public.interests where id=p_interest_id and user_id=u;
 perform 1 from public.recommendations where id=i.recommendation_id for update;
 select * into i from public.interests where id=p_interest_id and user_id=u for update;
 -- The pair's interest row is reused on a NEW recommendation. A delayed retry
 -- must not withdraw a later expression of interest with the same row ID.
 if i.recommendation_id is distinct from p_recommendation_id then
  return jsonb_build_object('id',i.id,'status','stale');
 end if;
 if i.status='pending' then
  select expires_at into expiry from public.recommendations where id=i.recommendation_id;
  update public.interests set status=case when expiry is null or expiry<=now() then 'expired' else 'withdrawn' end
   where id=i.id returning * into i;
  -- Prevent an old interested recommendation from silently reviving withdrawal.
  update public.recommendations set status='expired' where id=i.recommendation_id and status='interested';
 end if;
 return jsonb_build_object('id',i.id,'status',i.status);
end $$;
revoke all on function public.withdraw_interest(uuid,uuid) from public,anon;
grant execute on function public.withdraw_interest(uuid,uuid) to authenticated;

-- Ascending cursor is separate from backwards pagination: reconnect drains every
-- page after the last confirmed cursor, rather than repeatedly fetching latest 50.
create function public.get_messages_after(p_connection_id uuid,p_after_time timestamptz,p_after_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not public.can_access_connection(p_connection_id,false) then raise exception 'NOT_FOUND'; end if;
 if p_after_time is null or p_after_id is null then raise exception 'STALE_STATE'; end if;
 select coalesce(jsonb_agg(to_jsonb(m) order by m.created_at,m.id),'[]'::jsonb) into result
 from (select id,connection_id,sender_id,body,kind,related_round_id,created_at,client_message_id,
   sender_id=auth.uid() as is_own
  from public.messages where connection_id=p_connection_id and deleted_at is null
   and (created_at,id)>(p_after_time,p_after_id)
  order by created_at,id limit 50) m;
 return result;
end $$;
revoke all on function public.get_messages_after(uuid,timestamptz,uuid) from public,anon;
grant execute on function public.get_messages_after(uuid,timestamptz,uuid) to authenticated;

create or replace function public.get_messages(p_connection_id uuid,p_before_time timestamptz default null,p_before_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not public.can_access_connection(p_connection_id,false) then raise exception 'NOT_FOUND'; end if;
 if (p_before_time is null)<>(p_before_id is null) then raise exception 'STALE_STATE'; end if;
 select coalesce(jsonb_agg(to_jsonb(m) order by m.created_at,m.id),'[]'::jsonb) into result
 from (select id,connection_id,sender_id,body,kind,related_round_id,created_at,client_message_id,
   sender_id=auth.uid() as is_own
  from public.messages where connection_id=p_connection_id and deleted_at is null
   and (p_before_time is null or (created_at,id)<(p_before_time,p_before_id))
  order by created_at desc,id desc limit 50) m;
 return result;
end $$;

-- Stamp messages only after the canonical locks have been obtained. now() uses
-- transaction start time and could otherwise place a waiting send behind a cursor.
create or replace function public.send_message(p_connection_id uuid,p_client_message_id uuid,p_body text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.connections; m public.messages; recipient uuid;
begin
 if not public.check_rate_limit('chat:send',30) then raise exception 'RATE_LIMITED'; end if;
 if p_body is null or char_length(btrim(p_body)) not between 1 and 2000 or p_client_message_id is null then raise exception 'STALE_STATE'; end if;
 select * into c from public.connections where id=p_connection_id;
 if not public.can_access_connection(c.id,true) then raise exception 'NOT_FOUND'; end if;
 perform 1 from public.accounts where id in(c.user_low,c.user_high) order by id for update;
 perform 1 from public.connections where id=c.id for update;
 if not public.can_access_connection(c.id,true) then raise exception 'CONNECTION_CLOSED'; end if;
 select * into m from public.messages where sender_id=auth.uid() and client_message_id=p_client_message_id;
 if found then
  if m.connection_id<>c.id or m.deleted_at is not null then raise exception 'STALE_STATE'; end if;
  return (to_jsonb(m)-'deleted_at')||'{"is_own":true}'::jsonb;
 end if;
 insert into public.messages(connection_id,sender_id,client_message_id,body,created_at)
 values(c.id,auth.uid(),p_client_message_id,btrim(p_body),clock_timestamp()) returning * into m;
 recipient:=case when c.user_low=auth.uid() then c.user_high else c.user_low end;
 insert into public.notifications(user_id,category,entity_id,event_key)
 select recipient,'conversation',c.id,'message:'||m.id
 where not exists(select 1 from public.trust_settings t where t.user_id=recipient and not t.notifications_enabled)
 on conflict(event_key) do nothing;
 insert into public.outbox(event_key,category,entity_id) values('message:'||m.id,'conversation_updated',c.id) on conflict do nothing;
 return (to_jsonb(m)-'deleted_at')||'{"is_own":true}'::jsonb;
end $$;
