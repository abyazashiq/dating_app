-- Withdrawal only: suspended members do not gain arbitrary assessment writes,
-- private-table grants, new topic consent or access to somebody else's history.
create function public.privacy_own_topics()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=public.privacy_require_actor();
begin
 return (select coalesce(jsonb_agg(jsonb_build_object('purpose',purpose,
   'grantedAt',granted_at,'active',withdrawn_at is null) order by granted_at desc),'[]'::jsonb)
   from public.assessment_topic_consents where user_id=u);
end $$;
revoke all on function public.privacy_own_topics() from public,anon;
grant execute on function public.privacy_own_topics() to authenticated;

create function public.privacy_withdraw_topic(p_purpose text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=public.privacy_require_actor(); features text[]; question_ids text[]; pv integer; changed boolean;
begin
 select profile_version into pv from public.accounts where id=u and status in ('active','suspended')
   and mode='evaluation' and cohort='evaluation' for update;
 if not found then raise exception 'account unavailable' using errcode='42501'; end if;
 if not public.check_rate_limit('identity:consent',20) then raise exception 'RATE_LIMITED' using errcode='54000'; end if;
 if p_purpose is null or p_purpose<>all(array[
   'assessment:world.politics','assessment:world.belief','assessment:interact.affection',
   'assessment:practical.region','assessment:life.habits'
 ]) then raise exception 'Unknown optional purpose' using errcode='22023'; end if;
 select coalesce(array_agg(distinct feature_id),'{}') into features
 from public.assessment_feature_definitions where definition->>'consentPurpose'=p_purpose;
 select coalesce(array_agg(distinct question_id),'{}') into question_ids
 from public.assessment_question_definitions where definition->'featureIds' ?| features;
 -- Include canonical direct-question IDs for old registered definitions.
 question_ids:=question_ids||features;
 changed:=exists(select 1 from public.assessment_topic_consents where user_id=u and purpose=p_purpose and withdrawn_at is null)
   or exists(select 1 from public.assessment_sessions where user_id=u and snapshot->'consentPurposes' ? p_purpose)
   or exists(select 1 from public.feature_states where user_id=u and feature_id=any(features))
   or exists(select 1 from public.assessment_response_revisions where user_id=u and question_id=any(question_ids))
   or exists(select 1 from public.feature_corrections where user_id=u and feature_id=any(features));
 if not changed then return jsonb_build_object('withdrawn',true,'topics',public.privacy_own_topics()); end if;
 update public.assessment_topic_consents set withdrawn_at=now() where user_id=u and purpose=p_purpose and withdrawn_at is null;
 delete from public.assessment_response_revisions where user_id=u and question_id=any(question_ids);
 delete from public.feature_corrections where user_id=u and feature_id=any(features);
 delete from public.assessment_evidence where user_id=u and feature_id=any(features);
 delete from public.feature_states where user_id=u and feature_id=any(features);
 -- Direct-only restricted features cannot supply ordinary inferred evidence.
 -- Remaining positions stay unchanged; advance their global profile revision.
 pv:=pv+1;
 update public.feature_states set state=jsonb_set(state,'{version}',to_jsonb(pv)) where user_id=u;
 update public.assessment_sessions s set revision=s.revision+1,updated_at=now(),
   snapshot=jsonb_set(jsonb_set(jsonb_set(jsonb_set(s.snapshot,'{responses}',
     (select coalesce(jsonb_agg(r),'[]'::jsonb) from jsonb_array_elements(coalesce(s.snapshot->'responses','[]')) r
       where not ((r->>'questionId')=any(question_ids)))),'{corrections}',
     (select coalesce(jsonb_agg(c),'[]'::jsonb) from jsonb_array_elements(coalesce(s.snapshot->'corrections','[]')) c
       where not ((c->>'featureId')=any(features)))),'{consentPurposes}',
     (select coalesce(jsonb_agg(p),'[]'::jsonb) from jsonb_array_elements(coalesce(s.snapshot->'consentPurposes','[]')) p
       where p#>>'{}'<>p_purpose)),'{revision}',to_jsonb(s.revision+1))
 where user_id=u;
 update public.accounts set profile_version=pv,updated_at=now() where id=u;
 insert into public.assessment_events(user_id,profile_version) values(u,pv);
 return jsonb_build_object('withdrawn',true,'topics',public.privacy_own_topics());
end $$;
revoke all on function public.privacy_withdraw_topic(text) from public,anon;
grant execute on function public.privacy_withdraw_topic(text) to authenticated;
