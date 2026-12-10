-- Must run AFTER 120100 defines can_access_connection. No direct mutation grants.
-- Chat notifications and trust settings exist by this late migration. Deliberately
-- internal: callers cannot choose recipients, payloads, limits or arbitrary entities.
create function public.internal_game_notify(p_game_id uuid,p_event text,p_key text,p_both boolean)
returns void language plpgsql security definer set search_path='' as $$
declare connection uuid;
begin
 select connection_id into connection from public.game_sessions where id=p_game_id;
 if connection is null or not public.can_access_connection(connection,true) then raise exception 'NOT_FOUND'; end if;
 insert into public.notifications(user_id,category,entity_id,event_key)
 select p.user_id,'game',connection,'game:'||p_game_id||':'||p_event||':'||p_key||':'||p.user_id
 from public.game_participants p left join public.trust_settings t on t.user_id=p.user_id
 where p.session_id=p_game_id and (p_both or p.user_id<>auth.uid())
 and coalesce(t.notifications_enabled,true)
 on conflict(event_key) do nothing;
end $$;
revoke all on function public.internal_game_notify(uuid,text,text,boolean) from public,anon,authenticated;

grant select on public.game_sessions,public.game_participants,public.game_rounds,public.game_answers,public.game_reflections,public.game_continuations to authenticated;
create policy game_sessions_read on public.game_sessions for select to authenticated
 using(public.can_access_connection(connection_id,true));
create policy game_participants_read on public.game_participants for select to authenticated
 using(exists(select 1 from public.game_sessions s where s.id=session_id and public.can_access_connection(s.connection_id,true)));
create policy game_rounds_read on public.game_rounds for select to authenticated
 using(exists(select 1 from public.game_sessions s where s.id=session_id and public.can_access_connection(s.connection_id,true)
 and (select count(*) from public.game_participants p where p.session_id=s.id and p.consent)=2));
create policy game_answers_read on public.game_answers for select to authenticated
 using(exists(select 1 from public.game_rounds r join public.game_sessions s on s.id=r.session_id
 where r.id=round_id and public.can_access_connection(s.connection_id,true) and (user_id=auth.uid() or r.state='revealed')));
create policy game_reflections_read on public.game_reflections for select to authenticated
 using(exists(select 1 from public.game_rounds r join public.game_sessions s on s.id=r.session_id
 where r.id=round_id and r.state='revealed' and public.can_access_connection(s.connection_id,true)));
create policy game_continuations_read on public.game_continuations for select to authenticated
 using(exists(select 1 from public.game_rounds r join public.game_sessions s on s.id=r.session_id
 where r.id=round_id and public.can_access_connection(s.connection_id,true)));
