create function public.get_messages(p_connection_id uuid,p_before_time timestamptz default null,p_before_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not public.can_access_connection(p_connection_id,false) then raise exception 'NOT_FOUND'; end if;
 select coalesce(jsonb_agg(to_jsonb(m) order by m.created_at,m.id),'[]'::jsonb) into result
 from (select id,connection_id,sender_id,body,kind,related_round_id,created_at,client_message_id from public.messages
 where connection_id=p_connection_id and deleted_at is null
 and (p_before_time is null or (created_at,id)<(p_before_time,p_before_id))
 order by created_at desc,id desc limit 50) m;
 return result;
end $$;
revoke all on function public.get_messages(uuid,timestamptz,uuid) from public;
grant execute on function public.get_messages(uuid,timestamptz,uuid) to authenticated;

create function public.send_message(p_connection_id uuid,p_client_message_id uuid,p_body text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.connections; m public.messages; recipient uuid;
begin
 if not public.check_rate_limit('chat:send',30) then raise exception 'RATE_LIMITED'; end if;
 if char_length(btrim(p_body)) not between 1 and 2000 then raise exception 'STALE_STATE'; end if;
 select * into c from public.connections where id=p_connection_id;
 if not public.can_access_connection(c.id,true) then raise exception 'NOT_FOUND'; end if;
 perform 1 from public.accounts where id in(c.user_low,c.user_high) order by id for update;
 perform 1 from public.connections where id=c.id for update;
 if not public.can_access_connection(c.id,true) then raise exception 'CONNECTION_CLOSED'; end if;
 select * into m from public.messages where sender_id=auth.uid() and client_message_id=p_client_message_id;
 if found then
  if m.connection_id<>c.id then raise exception 'STALE_STATE'; end if;
  return to_jsonb(m)-'deleted_at';
 end if;
 insert into public.messages(connection_id,sender_id,client_message_id,body)
 values(c.id,auth.uid(),p_client_message_id,btrim(p_body)) returning * into m;
 recipient:=case when c.user_low=auth.uid() then c.user_high else c.user_low end;
 insert into public.notifications(user_id,category,entity_id,event_key)
 select recipient,'conversation',c.id,'message:'||m.id
 where not exists(select 1 from public.trust_settings t where t.user_id=recipient and not t.notifications_enabled)
 on conflict(event_key) do nothing;
 insert into public.outbox(event_key,category,entity_id) values('message:'||m.id,'conversation_updated',c.id) on conflict do nothing;
 return to_jsonb(m)-'deleted_at';
end $$;
revoke all on function public.send_message(uuid,uuid,text) from public;
grant execute on function public.send_message(uuid,uuid,text) to authenticated;

create function public.read_notification(p_notification_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not public.check_rate_limit('chat:notification',60) then raise exception 'RATE_LIMITED'; end if;
 if not public.internal_account_active(auth.uid()) then raise exception 'NOT_FOUND'; end if;
 update public.notifications set read_at=coalesce(read_at,now()) where id=p_notification_id and user_id=auth.uid();
 if not found then raise exception 'NOT_FOUND'; end if;
 return '{"read":true}'::jsonb;
end $$;
revoke all on function public.read_notification(uuid) from public;
grant execute on function public.read_notification(uuid) to authenticated;

-- Generic durable events for mutual creation; no assessment or game choices.
create function public.notify_connection_created()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.notifications(user_id,category,entity_id,event_key)
 select u.id,'connection',new.id,'connection:'||new.id||':'||u.id
 from (values(new.user_low),(new.user_high)) u(id)
 where not exists(select 1 from public.trust_settings t where t.user_id=u.id and not t.notifications_enabled)
 on conflict(event_key) do nothing;
 return new;
end $$;
revoke all on function public.notify_connection_created() from public,anon,authenticated;
create trigger connection_notification after insert on public.connections
 for each row execute function public.notify_connection_created();
