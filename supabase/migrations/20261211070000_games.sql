-- Immutable locally authored scenes; no assessment data enters the game engine.
create table public.game_templates (
 id text primary key, version integer not null default 1,
 mechanic text not null check(mechanic in ('mind','adventure','story','perspectives','life','new')),
 stage text not null default 'first', topic_ids text[] not null default array['everyday'],
 feature_refs text[] not null default '{}', relation_kinds text[] not null default array['unknown_topic'],
 sensitivity text not null default 'low', required_permissions text[] not null default '{}',
 estimated_seconds integer not null default 60, scene text not null,
 options jsonb not null, round_type text not null default 'single_choice',
 followups jsonb not null default '{"same":"What makes that option appealing to each of you? Similar picks can have different reasons.","different":"What is appealing about each arrangement? There is no need to agree."}',
 next_template_rules jsonb not null default '{"same":"Explore two reasons behind the shared choice.","different":"Try making room for both preferences."}'
);
insert into public.game_templates(id,mechanic,scene,options) values
 ('mind-window','mind','Unexpected Sunday: an hour opens up before lunch. Where does your attention go?','["A neighbourhood walk","A slow breakfast","A small creative project","Nothing scheduled"]'),
 ('mind-sound','mind','A Day Without Plans: choose the background sound for a quiet afternoon.','["Rain at the window","A favourite album","A lively street","Comfortable silence"]'),
 ('mind-souvenir','mind','You can keep one tiny reminder from a fictional day trip. What do you pick?','["A paper map","A snack recipe","A silly photo","A story to retell"]'),
 ('mind-surprise','mind','A friend leaves a mystery envelope marked open when bored. What would you hope is inside?','["A puzzle","A walking route","A drawing challenge","A playlist"]'),
 ('adventure-weekend','adventure','48 Hours, Two People: a fictional free weekend and ₹15,000. Where would you start?','["Mountains","Beach","A new city","Stay in and save"]'),
 ('adventure-weather','adventure','Weather changes your fictional weekend plan. What arrangement would you try?','["Follow a spontaneous indoor idea","Find a quiet café","Replan the day together","Take separate time then meet"]'),
 ('adventure-tickets','adventure','Two Tickets: a train gets you to a small town with six free hours. Pick an anchor for the day.','["The market","A riverside trail","A local museum","Lunch followed by wandering"]'),
 ('adventure-detour','adventure','The last bus leaves early. You have time for one final stop before heading home.','["Sunset viewpoint","A bakery for the ride","A postcard shop","Go early and relax at the station"]'),
 ('story-object','story','What Made You Choose That? Pick an everyday object that could open a story, without sharing the story yet.','["A well-used cup","An old ticket","A borrowed book","Something you made"]'),
 ('story-skill','story','Choose a kind of learning experience you might enjoy talking about. You can keep details private.','["A kitchen experiment","Learning a route","Fixing something small","Trying a creative skill"]'),
 ('story-place','story','Choose a place-shaped memory doorway. It need not be a real address or a personal disclosure.','["Somewhere outdoors","A busy public place","A familiar room","An imagined place from a story"]'),
 ('story-kindness','story','Pick a small everyday moment you would be comfortable reflecting on.','["Someone saved a seat","Someone explained a tricky task","Someone remembered a preference","Someone made space for quiet"]'),
 ('perspectives-cafe','perspectives','A café has one large shared table and several small ones. Your fictional group arrives in pairs. How would you approach seating?','["Ask everyone what works","Start together and split later","Keep pairs at small tables","Let people choose as they arrive"]'),
 ('perspectives-route','perspectives','Two friends disagree about a scenic but slower route. Which approach would you first try?','["Hear what matters about each route","Set a time limit for the detour","Take the direct route this time","Travel separately and meet there"]'),
 ('perspectives-host','perspectives','A host plans every hour of a casual visit; a guest wants open space. Which experiment might help?','["One planned anchor","Alternating planned and free time","Separate optional activities","A fresh conversation about expectations"]'),
 ('perspectives-project','perspectives','A fictional community garden team has ideas but only one afternoon. Where would you begin?','["Try a small prototype","Agree on one useful task","Gather everyone’s ideas first","Divide into independent tasks"]'),
 ('life-week','life','Build Our Ideal Week: hypothetically, where would you protect an hour together in a busy week?','["A weekday meal","A morning walk","A weekend ritual","Choose afresh each week"]'),
 ('life-home','life','The Home We Imagine: a hypothetical shared room has one spare corner. What could it become?','["A reading nook","A creative workbench","A flexible guest corner","Open space with no assigned use"]'),
 ('life-email','life','During a hypothetical trip, a non-urgent job email arrives. What boundary would you prefer to discuss?','["Check at one agreed time","Leave it until returning","Take a short separate work break","Decide based on the day"]'),
 ('life-guests','life','In a hypothetical shared home, friends ask to visit next weekend. Which planning habit would you explore?','["Check together before replying","Keep one regular hosting day","Offer a short visit first","Meet somewhere outside"]'),
 ('new-swap','new','Trade a tiny recommendation: what kind would you enjoy receiving today?','["A short song","A simple recipe","A local walking idea","A five-minute creative exercise"]'),
 ('new-first','new','Choose a low-stakes first attempt you could imagine trying, not a promise to do it.','["Sketch an everyday object","Make an unfamiliar snack","Learn a simple rhythm","Find a new walking loop"]'),
 ('new-two','new','You each bring a different curiosity to an afternoon. How might you combine them?','["Take turns introducing one","Invent a small mash-up","Try both in short sessions","Keep separate projects and compare notes"]'),
 ('new-repeat','new','A small experiment was interesting but awkward. What would make another attempt inviting?','["A shorter version","A different setting","Help from someone experienced","Try a different experiment instead"]');
update public.game_templates set stage='deeper',sensitivity='moderate',required_permissions=array['hypothetical_future'] where mechanic='life';
update public.game_templates set topic_ids=array['local_outing'] where id in ('mind-window','adventure-tickets','story-place','perspectives-cafe','new-swap');
update public.game_templates set topic_ids=array['everyday_routines'] where id in ('mind-sound','adventure-detour','story-object','perspectives-host','life-week','life-home','new-first');

create table public.game_sessions (
 id uuid primary key default gen_random_uuid(), connection_id uuid not null references public.connections(id) on delete cascade,
 created_by uuid not null references public.accounts(id) on delete cascade, mechanic text not null,
 bundle_version integer not null default 1, personalization_source text not null default 'generic_pair_seed',
 stage text not null default 'invited' check(stage in ('invited','active','completed','declined','closed')),
 current_round integer not null default 1, state_version integer not null default 1,
 request_id uuid not null, created_at timestamptz not null default now(), unique(created_by,request_id)
);
create index game_sessions_connection_idx on public.game_sessions(connection_id,created_at);
create table public.game_participants (
 session_id uuid not null references public.game_sessions(id) on delete cascade,
 user_id uuid not null references public.accounts(id) on delete cascade,
 consent boolean not null default false, public_topics_consent boolean not null default false,
 paused boolean not null default false, joined_at timestamptz,
 primary key(session_id,user_id)
);
create index game_participants_user_idx on public.game_participants(user_id);
create table public.game_rounds (
 id uuid primary key default gen_random_uuid(), session_id uuid not null references public.game_sessions(id) on delete cascade,
 ordinal integer not null, template_id text not null references public.game_templates(id),
 snapshot jsonb not null, state text not null default 'open' check(state in ('open','revealed','skipped','closed')),
 version integer not null default 1, branch_prompt text,
 arrangement text check(length(arrangement)<=1000), arrangement_by uuid references public.accounts(id) on delete set null,
 arrangement_accepted boolean not null default false, unique(session_id,ordinal)
);
create table public.game_answers (
 round_id uuid not null references public.game_rounds(id) on delete cascade,
 user_id uuid not null references public.accounts(id) on delete cascade,
 choice integer not null, prediction integer, submitted_at timestamptz not null default now(),
 primary key(round_id,user_id)
);
create index game_answers_user_idx on public.game_answers(user_id);
create table public.game_continuations (
 round_id uuid not null references public.game_rounds(id) on delete cascade,
 user_id uuid not null references public.accounts(id) on delete cascade,
 primary key(round_id,user_id)
);
create table public.game_reflections (
 id uuid primary key default gen_random_uuid(), round_id uuid not null references public.game_rounds(id) on delete cascade,
 user_id uuid not null references public.accounts(id) on delete cascade, kind text not null check(kind in ('why','arrangement','perspective','recommendation')),
 body text not null check(length(body) between 1 and 1000), created_at timestamptz not null default now()
);
create index game_reflections_round_idx on public.game_reflections(round_id);
create table public.game_requests (
 session_id uuid not null references public.game_sessions(id) on delete cascade,
 user_id uuid not null references public.accounts(id) on delete cascade, request_id uuid not null,
 payload jsonb not null, primary key(session_id,user_id,request_id)
);
do $$ declare t text; begin
 foreach t in array array['game_templates','game_sessions','game_participants','game_rounds','game_answers','game_continuations','game_reflections','game_requests'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon,authenticated',t);
 end loop;
end $$;

-- Narrow allowlist: exact, already-public city/intention only; no free text, private
-- preferences, assessment values, scores or feature_states are queried or seeded.
-- Both separately opt into use for this activity before any profile field is read.
create function public.internal_game_public_topics(p_game_id uuid)
returns text[] language plpgsql stable security definer set search_path='' as $$
declare s public.game_sessions; topics text[]:='{}';
begin
 select * into s from public.game_sessions where id=p_game_id;
 if s.id is null or not public.can_access_connection(s.connection_id,true) then raise exception 'NOT_FOUND'; end if;
 if (select count(*) from public.game_participants where session_id=s.id and consent and public_topics_consent)<>2 then return topics; end if;
 select array_remove(array[
  case when a.city_id=b.city_id then 'local_outing' end,
  case when a.intention=b.intention and a.intention in ('long-term','marriage') then 'everyday_routines' end
 ],null) into topics
 from public.connections c join public.member_profiles a on a.user_id=c.user_low
 join public.member_profiles b on b.user_id=c.user_high where c.id=s.connection_id;
 return coalesce(topics,'{}');
end $$;
revoke all on function public.internal_game_public_topics(uuid) from public,anon,authenticated;

create function public.internal_game_bundle(p_game_id uuid)
returns void language plpgsql security definer set search_path='' as $$
declare s public.game_sessions; c public.connections; topics text[]; t record; n integer:=0;
begin
 select * into s from public.game_sessions where id=p_game_id;
 select * into c from public.connections where id=s.connection_id;
 topics:=public.internal_game_public_topics(s.id);
 update public.game_sessions set personalization_source=case when cardinality(topics)>0 then 'mutually_permitted_public_topics' else 'generic_pair_seed' end where id=s.id;
 -- Fixed introductory adventure, then public-topic relevance, history, independent
 -- pair UUID seed. A missing/declined permission never lets private data affect order.
 for t in select gt.* from public.game_templates gt where gt.mechanic=s.mechanic
 order by case when s.mechanic='adventure' then case gt.id when 'adventure-weekend' then 0 when 'adventure-weather' then 1 else 2 end else 0 end,
 (gt.topic_ids && topics) desc,
 (select count(*) from public.game_rounds r join public.game_sessions old_s on old_s.id=r.session_id
 join public.connections old on old.id=old_s.connection_id where r.template_id=gt.id
 and (c.user_low in(old.user_low,old.user_high) or c.user_high in(old.user_low,old.user_high))),
 md5(c.id::text||gt.id) limit 3 loop
  n:=n+1;
  insert into public.game_rounds(session_id,ordinal,template_id,snapshot) values(s.id,n,t.id,to_jsonb(t));
 end loop;
end $$;
revoke all on function public.internal_game_bundle(uuid) from public,anon,authenticated;

-- PL/pgSQL resolves the late connection access helper at invocation, not migration creation.
create function public.get_game(p_game_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare s public.game_sessions; result jsonb;
begin
 select * into s from public.game_sessions where id=p_game_id;
 if s.id is null or not public.can_access_connection(s.connection_id,true) then raise exception 'NOT_FOUND'; end if;
 select to_jsonb(s) || jsonb_build_object('viewer_id',auth.uid(),
 'participants',(select jsonb_agg(to_jsonb(p)) from public.game_participants p where p.session_id=s.id),
 'rounds',(select coalesce(jsonb_agg(to_jsonb(r) || jsonb_build_object(
 'answers',(select coalesce(jsonb_agg(to_jsonb(a)),'[]'::jsonb) from public.game_answers a where a.round_id=r.id and (a.user_id=auth.uid() or r.state='revealed')),
 'continuing',(select coalesce(jsonb_agg(c.user_id),'[]'::jsonb) from public.game_continuations c where c.round_id=r.id),
 'reflections',(select coalesce(jsonb_agg(to_jsonb(f)),'[]'::jsonb) from public.game_reflections f where f.round_id=r.id and r.state='revealed')
 ) order by r.ordinal),'[]'::jsonb) from public.game_rounds r where r.session_id=s.id
 and (select count(*) from public.game_participants p where p.session_id=s.id and p.consent)=2)) into result;
 return result;
end $$;

create function public.list_games(p_connection_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.can_access_connection(p_connection_id,true) then raise exception 'NOT_FOUND'; end if;
 return (select coalesce(jsonb_agg(to_jsonb(s) order by s.created_at desc),'[]'::jsonb) from public.game_sessions s where s.connection_id=p_connection_id);
end $$;

create function public.create_game(p_connection_id uuid,p_mechanic text,p_request_id uuid,p_deeper_consent boolean default false,p_public_topics_consent boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.connections; g uuid;
begin
  if not public.check_rate_limit('games:create',12) then raise exception 'RATE_LIMITED'; end if;
 select * into c from public.connections where id=p_connection_id;
 if c.id is null then raise exception 'NOT_FOUND'; end if;
 perform 1 from public.accounts where id in(c.user_low,c.user_high) order by id for update;
 perform 1 from public.connections where id=c.id for update;
 if not public.can_access_connection(c.id,true) then raise exception 'NOT_FOUND'; end if;
 select id into g from public.game_sessions where created_by=auth.uid() and request_id=p_request_id and connection_id=c.id and mechanic=p_mechanic;
 if g is not null then return public.get_game(g); end if;
  if p_mechanic not in ('mind','adventure','story','perspectives','life','new') or (p_mechanic='life' and not coalesce(p_deeper_consent,false)) or p_request_id is null then raise exception 'STALE_STATE'; end if;
 if (select count(*) from public.game_sessions where connection_id=c.id and stage in ('invited','active'))>=6 then raise exception 'STALE_STATE'; end if;
 insert into public.game_sessions(connection_id,created_by,mechanic,request_id) values(c.id,auth.uid(),p_mechanic,p_request_id) returning id into g;
  insert into public.game_participants(session_id,user_id,consent,public_topics_consent,joined_at)
  select g,u,u=auth.uid(),u=auth.uid() and coalesce(p_public_topics_consent,false),case when u=auth.uid() then now() end from unnest(array[c.user_low,c.user_high]) u;
  perform public.internal_game_notify(g,'invited',p_request_id::text,false);
 return public.get_game(g);
end $$;

create function public.game_action(p_game_id uuid,p_action text,p_version integer,p_request_id uuid,p_payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare s public.game_sessions; c public.connections; r public.game_rounds; prev jsonb; choice_n integer; predict_n integer; branch text;
begin
  if not public.check_rate_limit('games:mutate',60) then raise exception 'RATE_LIMITED'; end if;
 select * into s from public.game_sessions where id=p_game_id;
 select * into c from public.connections where id=s.connection_id;
 if c.id is null then raise exception 'NOT_FOUND'; end if;
 -- Consistent with connection close/block transitions: accounts -> connection -> game -> round.
 perform 1 from public.accounts where id in(c.user_low,c.user_high) order by id for update;
 perform 1 from public.connections where id=c.id for update;
 if not public.can_access_connection(c.id,true) then raise exception 'NOT_FOUND'; end if;
 select * into s from public.game_sessions where id=p_game_id for update;
 select payload into prev from public.game_requests where session_id=s.id and user_id=auth.uid() and request_id=p_request_id;
 if found then
  if prev<>jsonb_build_object('action',p_action,'payload',p_payload) then raise exception 'STALE_STATE'; end if;
  return public.get_game(s.id);
 end if;
 if p_request_id is null or p_version is distinct from s.state_version then raise exception 'STALE_STATE'; end if;
 select * into r from public.game_rounds where session_id=s.id and ordinal=s.current_round for update;
 if p_action='join' and s.stage='invited' then
  if s.mechanic='life' and coalesce((p_payload->>'deeperConsent')::boolean,false)=false then raise exception 'STALE_STATE'; end if;
   update public.game_participants set consent=true,public_topics_consent=coalesce((p_payload->>'publicTopicsConsent')::boolean,false),joined_at=now() where session_id=s.id and user_id=auth.uid();
   if (select count(*) from public.game_participants where session_id=s.id and consent)=2 then
    perform public.internal_game_bundle(s.id);
    update public.game_sessions set stage='active' where id=s.id;
   end if;
 elsif p_action='decline' and s.stage='invited' then
  update public.game_sessions set stage='declined' where id=s.id;
 elsif p_action='close' and s.stage in ('active','invited') then
  update public.game_sessions set stage='closed' where id=s.id;
  update public.game_rounds set state='closed',version=version+1 where session_id=s.id and state='open';
 elsif p_action in ('pause','resume') and s.stage='active' then
  update public.game_participants set paused=(p_action='pause') where session_id=s.id and user_id=auth.uid();
 elsif s.stage='active' and not exists(select 1 from public.game_participants where session_id=s.id and (not consent or paused)) then
  if p_action='answer' and r.state='open' and p_payload->>'roundId'=r.id::text then
   choice_n:=(p_payload->>'choice')::integer; predict_n:=(p_payload->>'prediction')::integer;
   if choice_n is null or choice_n<0 or choice_n>=jsonb_array_length(r.snapshot->'options')
    or (predict_n is not null and (s.mechanic<>'mind' or predict_n<0 or predict_n>=jsonb_array_length(r.snapshot->'options')))
    or exists(select 1 from public.game_answers where round_id=r.id and user_id=auth.uid()) then raise exception 'STALE_STATE'; end if;
   insert into public.game_answers(round_id,user_id,choice,prediction) values(r.id,auth.uid(),choice_n,predict_n);
   -- A first answer does NOT change public version/state or expose partner submission status.
   if (select count(*) from public.game_answers where round_id=r.id)=2 then
    select case when count(distinct choice)=1 then 'same' else 'different' end into branch from public.game_answers where round_id=r.id;
    update public.game_rounds set state='revealed',version=version+1,branch_prompt=r.snapshot->'followups'->>branch where id=r.id;
    update public.game_sessions set state_version=state_version+1 where id=s.id;
    update public.game_rounds set branch_prompt=r.snapshot->'next_template_rules'->>branch where session_id=s.id and ordinal=s.current_round+1;
     insert into public.outbox(event_key,category,entity_id) values('game-reveal:'||r.id,'game_revealed',r.id) on conflict do nothing;
     perform public.internal_game_notify(s.id,'revealed',r.id::text,true);
   end if;
  elsif p_action='skip' and r.state='open' and p_payload->>'roundId'=r.id::text then
   update public.game_rounds set state='skipped',version=version+1 where id=r.id;
  elsif p_action='advance' and r.state in ('revealed','skipped') then
   insert into public.game_continuations(round_id,user_id) values(r.id,auth.uid()) on conflict do nothing;
   if (select count(*) from public.game_continuations where round_id=r.id)=2 then
    if s.current_round=(select max(ordinal) from public.game_rounds where session_id=s.id) then
     update public.game_sessions set stage='completed' where id=s.id;
    else update public.game_sessions set current_round=current_round+1 where id=s.id; end if;
   end if;
  elsif p_action='arrange' and r.state='revealed' and s.mechanic='adventure'
   and length(trim(p_payload->>'body')) between 1 and 1000 then
   update public.game_rounds set arrangement=trim(p_payload->>'body'),arrangement_by=auth.uid(),arrangement_accepted=false,version=version+1 where id=r.id;
  elsif p_action='agree' and r.state='revealed' and s.mechanic='adventure' and r.arrangement is not null and r.arrangement_by<>auth.uid() then
   update public.game_rounds set arrangement_accepted=true,version=version+1 where id=r.id;
  elsif p_action='perspective' and r.state='revealed' and s.mechanic='perspectives' then
   choice_n:=(p_payload->>'choice')::integer;
   if choice_n is null or choice_n<0 or choice_n>=jsonb_array_length(r.snapshot->'options') then raise exception 'STALE_STATE'; end if;
   insert into public.game_reflections(round_id,user_id,kind,body)
   values(r.id,auth.uid(),'perspective','After considering another perspective, I would explore: '||(r.snapshot->'options'->>choice_n));
  elsif p_action='reflect' and r.state='revealed' and p_payload->>'kind' in ('why','arrangement','perspective','recommendation')
   and length(trim(p_payload->>'body')) between 1 and 1000 then
   insert into public.game_reflections(round_id,user_id,kind,body) values(r.id,auth.uid(),p_payload->>'kind',trim(p_payload->>'body'));
  else raise exception 'STALE_STATE'; end if;
 else raise exception 'STALE_STATE'; end if;
  if p_action<>'answer' then update public.game_sessions set state_version=state_version+1 where id=s.id; end if;
  if p_action in ('join','decline','close','skip','advance','reflect','arrange','agree','perspective') then
   perform public.internal_game_notify(s.id,'updated',p_request_id::text,false);
  end if;
 insert into public.game_requests(session_id,user_id,request_id,payload) values(s.id,auth.uid(),p_request_id,jsonb_build_object('action',p_action,'payload',p_payload));
 return public.get_game(s.id);
end $$;
revoke all on function public.get_game(uuid),public.list_games(uuid),public.create_game(uuid,text,uuid,boolean,boolean),public.game_action(uuid,text,integer,uuid,jsonb) from public;
grant execute on function public.get_game(uuid),public.list_games(uuid),public.create_game(uuid,text,uuid,boolean,boolean),public.game_action(uuid,text,integer,uuid,jsonb) to authenticated;
