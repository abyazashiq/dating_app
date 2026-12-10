-- M02: private assessment authority. Only the authenticated application server can commit derived state.
create table public.assessment_feature_definitions (
  feature_id text not null, version integer not null, definition jsonb not null,
  primary key(feature_id, version)
);
create table public.assessment_question_definitions (
  question_id text not null, version integer not null, definition jsonb not null,
  primary key(question_id, version)
);
create table public.assessment_sessions (
  user_id uuid primary key references public.accounts(id) on delete cascade,
  revision integer not null default 0 check(revision >= 0),
  snapshot jsonb not null default '{"revision":0,"responses":[],"corrections":[],"consentPurposes":[]}',
  updated_at timestamptz not null default now()
);
create table public.assessment_response_revisions (
  id uuid primary key, user_id uuid not null references public.accounts(id) on delete cascade,
  question_id text not null, question_version integer not null, response jsonb not null,
  created_at timestamptz not null default now(),
  foreign key(question_id, question_version) references public.assessment_question_definitions(question_id,version)
);
create index assessment_response_owner_idx on public.assessment_response_revisions(user_id, question_id);
create table public.assessment_evidence (
  id text not null, user_id uuid not null references public.accounts(id) on delete cascade,
  feature_id text not null, evidence jsonb not null, primary key(user_id,id)
);
create index assessment_evidence_feature_idx on public.assessment_evidence(user_id, feature_id);
create table public.assessment_operations (
  user_id uuid not null references public.accounts(id) on delete cascade, idempotency_key uuid not null,
  command jsonb not null, revision integer not null, primary key(user_id,idempotency_key)
);
create table public.assessment_events (
  id bigint generated always as identity primary key, user_id uuid not null references public.accounts(id) on delete cascade,
  profile_version integer not null, kind text not null default 'profile_invalidated',
  created_at timestamptz not null default now(), unique(user_id,profile_version)
);
create table public.assessment_topic_consents (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.accounts(id) on delete cascade,
  purpose text not null, version integer not null default 1,
  granted_at timestamptz not null default now(), withdrawn_at timestamptz
);
create unique index assessment_topic_consent_active_idx on public.assessment_topic_consents(user_id,purpose) where withdrawn_at is null;
alter table public.assessment_feature_definitions enable row level security;
alter table public.assessment_question_definitions enable row level security;
alter table public.assessment_sessions enable row level security;
alter table public.assessment_response_revisions enable row level security;
alter table public.assessment_evidence enable row level security;
alter table public.assessment_operations enable row level security;
alter table public.assessment_events enable row level security;
alter table public.assessment_topic_consents enable row level security;
revoke all on public.assessment_feature_definitions, public.assessment_question_definitions,
  public.assessment_sessions, public.assessment_response_revisions, public.assessment_evidence,
  public.assessment_operations, public.assessment_events, public.assessment_topic_consents from anon, authenticated;
grant select on public.assessment_sessions, public.assessment_response_revisions, public.assessment_evidence to authenticated;
grant select on public.assessment_topic_consents to authenticated;
create policy assessment_session_owner on public.assessment_sessions for select to authenticated using(user_id = (select auth.uid()));
create policy assessment_response_owner on public.assessment_response_revisions for select to authenticated using(user_id = (select auth.uid()));
create policy assessment_evidence_owner on public.assessment_evidence for select to authenticated using(user_id = (select auth.uid()));
create policy assessment_consent_owner on public.assessment_topic_consents for select to authenticated using(user_id = (select auth.uid()));
