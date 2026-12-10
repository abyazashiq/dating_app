-- Must run AFTER 120100 defines can_access_connection. No direct mutation grants.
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
