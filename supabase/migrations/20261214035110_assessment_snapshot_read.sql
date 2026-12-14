-- One MVCC statement, one owner-only request: no stale private response cache.
-- SECURITY INVOKER preserves all existing account/assessment RLS restrictions.
create function public.read_own_assessment_snapshot()
returns jsonb
language sql stable security invoker
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'userId', a.id,
    'snapshot', coalesce(s.snapshot, '{"revision":0,"responses":[],"corrections":[],"consentPurposes":[]}'::jsonb),
    'profileVersion', a.profile_version,
    'states', coalesce((
      select jsonb_agg(f.state order by f.feature_id)
      from public.feature_states f where f.user_id = a.id
    ), '[]'::jsonb),
    'evidence', coalesce((
      select jsonb_agg(e.evidence order by e.id)
      from public.assessment_evidence e where e.user_id = a.id
    ), '[]'::jsonb)
  )
  from public.accounts a
  left join public.assessment_sessions s on s.user_id = a.id
  where a.id = (select auth.uid())
    and a.status = 'active' and a.mode = 'evaluation' and a.cohort = 'evaluation'
    and a.onboarding_complete
    and a.dob <= (current_date - interval '18 years')::date;
$$;
revoke all on function public.read_own_assessment_snapshot() from public, anon, authenticated;
grant execute on function public.read_own_assessment_snapshot() to authenticated;
