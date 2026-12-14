# Hosted Supabase setup — 2026-12-11

2026-12-14 public-signup continuation: owner changed project/master requirements
to permit public email registration. Reviewed forward signup migration applied;
unconfirmed accounts are pending until trusted Auth verification. Auth public
settings actually report email signup enabled, signup not disabled, automatic
email confirmation false and anonymous users disabled. No claim of inbox delivery.
Existing seed/users/data were not deleted. See `PUBLIC_SIGNUP.md`.

Project: `zmiblgenvquuyvowkruc`. Source base: `2857cac`.
This records database provisioning, **not** a deployed working application.

## Runtime setup continuation

### Current supersession — 2026-12-13

The historical partial seed/support/type observations below are superseded:
support contact is implemented and browser-checked; generated types parameterize
production clients. Original then additive seed completed with preserved journal.
Observed 34 accounts, 31 memberships, 32 assessment sessions, one aggregate release
and zero connections. Actual independent A/B browser login/supply/recommendations
pass; free/no-supply/cross-user profile denials pass. All 62 public tables have
RLS; anonymous public-function execution count is zero; authority is `mutual-v6`.
New arrangement migrations were locally tested before remote application.
Full provider journeys and public HTTPS acceptance remain unverified.
Latest warning-level checks covered security/performance/health: leaked-password
protection disabled, 21 Auth RLS init-plan findings, 64 intentional authenticated
definer APIs requiring continued review. No clean-advisor claim.

The owner configured the modern secret key and support email locally. Secure
preflight verified actual database access and Auth admin access using
`SUPABASE_SECRET_KEY`; no values were printed. Support email passes a basic
format check only (mailbox delivery/monitoring not independently verified).
Windows inheritance was removed from `.env.local` and `private`; access is
limited to the current user and SYSTEM before credential generation.

The actual seed was launched with the evaluation-only confirmation and ignored
local env, then interrupted by a tooling/server restart. A 2026-12-12 read-only
snapshot observed 28 Auth/app accounts, 25 bootstrap memberships, 18 assessment
sessions, 4,009 response revisions and no aggregate releases. Both integration
completion flags remain unrecorded. A process check found no seed node process;
recheck exclusivity before removing only its stale lock and resuming the original
journal. See `COMPLETION_AUDIT.md`. The observations below predate this seed.

Audit discovery: the supplied support email is not consumed by application code;
legal/safety pages still show configuration prose. Env setup alone did not
complete the support-contact UI requirement.

## Observed

- Before mutation: no public tables or migration history. Security, performance
  and health checks all available. Existing `rls_auto_enable()` event-trigger
  function was executable by API roles.
- All 30 checked-in application migrations applied sequentially through the
  authorized project-scoped MCP, without reset. All calls returned success.
- A 31st corrective migration removes anonymous function execution and makes
  future postgres-owned function access explicit. The optional RLS event trigger
  remains intact but is not executable by authenticated callers.
- SQL verification: 61 public tables; all 61 RLS enabled; zero anonymous-executable
  public functions; zero application accounts; 120 isolated synthetic research
  records. `profile-media` exists, private, JPEG-only, provider cap 5 MiB.
  Application upload limit remains the stricter 4 MiB.
- Actual anonymous REST calls to `get_discovery`, `membership_balance` and
  `rls_auto_enable` returned HTTP 401 / SQLSTATE `42501`.
- Official public-schema TypeScript snapshot:
  `../src/core/database.generated.ts`. Domain clients are not all converted to it.
- Ignored `.env.local` initialized with actual URL/publishable key, random job
  secret and enforced evaluation/demo settings. Server key/support remain blank.
  No evaluator passwords created, no seed run.
- Post-change local gates passed: lint, production build, sequential standalone
  typecheck, content/docs/host-limit validation, disposable DB smoke (31 files),
  communication (two 31-file replays), games (1,086 parity cases) and rights
  (46 assertions). These are not authenticated hosted journey evidence.

## Migration-history mapping

MCP chooses execution timestamps rather than local file versions. Each remote
name retains the complete local filename stem. **Do not run a blind CLI db push**:
reconcile history with the CLI's documented migration-repair workflow after
checking names and SQL against local files; do not reapply these migrations.
No history repair or original file renaming has been performed.

| Local version | Remote version |
|---|---|
| 20261211000000 | 20261211175342 |
| 20261211010000 | 20261211175344 |
| 20261211020000 | 20261211175346 |
| 20261211030000 | 20261211175348 |
| 20261211040000 | 20261211175349 |
| 20261211050000 | 20261211175350 |
| 20261211060000 | 20261211175351 |
| 20261211070000 | 20261211175353 |
| 20261211080000 | 20261211175354 |
| 20261211090000 | 20261211175355 |
| 20261211100000 | 20261211175402 |
| 20261211120000 | 20261211175403 |
| 20261211120100 | 20261211175405 |
| 20261211120200 | 20261211175406 |
| 20261211120300 | 20261211175408 |
| 20261211120400 | 20261211175409 |
| 20261211120500 | 20261211175411 |
| 20261211120600 | 20261211175412 |
| 20261211120700 | 20261211175414 |
| 20261211120800 | 20261211175415 |
| 20261211121000 | 20261211175421 |
| 20261211121100 | 20261211175422 |
| 20261211121200 | 20261211175423 |
| 20261211121300 | 20261211175425 |
| 20261211121400 | 20261211175426 |
| 20261211121500 | 20261211175428 |
| 20261211121600 | 20261211175429 |
| 20261211121700 | 20261211175431 |
| 20261211121800 | 20261211175432 |
| 20261211121900 | 20261211175434 |
| 20261211175539 | 20261211175626 |
| 20261212175333 | 20261212181445 |
| 20261212181850 | 20261212182040 |
| 20261213185431 | 20261213185937 |
| 20261213190320 | 20261213190453 |

The corrective migration remote SQL has equivalent statements with condensed formatting/comments;
compare executable SQL rather than byte hashes.

## Remaining advisor findings

No anonymous-execution warning remains. Security/performance/health coverage is
complete, but this is **not** a clean overall advisor result:

- 62 authenticated SECURITY DEFINER functions require continued authorization
  review. These include intended actor-guarded RPCs, not automatic vulnerabilities:
  [review guidance](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable).
- 21 per-row Auth RLS init-plan warnings:
  [performance guidance](https://supabase.com/docs/guides/database/database-linter?lint=0003_auth_rls_initplan).
- 22 RLS-without-policy notices include intentionally server-only tables:
  [guidance](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy).
- 27 unindexed-FK and 26 unused-index notices remain; no speculative indexes
  removed from this newly provisioned database.

## Secure owner prerequisites

1. Modern secret and support contact are now configured privately; never paste
   them into chat or commit them. Actual secret Auth/database preflight passed.
2. Private-journal directory ACL setup passed; safely resume the interrupted seed.
3. Continue with actual fictional Auth seed verification and hosted
   journey checks in `DEPLOYMENT.md`. Auth URL/mail configuration, Vercel plan
    eligibility and actual HTTPS deployment remain unverified.

## Assessment snapshot read — 2026-12-14
Additive source migration `20261214035110_assessment_snapshot_read.sql` applied
via MCP as hosted `20261214035332` (`assessment_snapshot_read`), after local
36-migration replay and targeted owner/anonymous/status/age/>1000-row tests.
Hosted catalog confirms STABLE, SECURITY INVOKER, authenticated execute and no
anonymous execute. Official hosted public-schema types regenerated and exact
body equality checked. No account/answer/payment/email settings were changed.
Existing timestamp differences still require reconciliation before CLI db push;
never blindly reapply hosted migrations.

## Initial assessment policy — 2026-12-14
Source `20261214042756_initial_assessment_flow.sql` applied as hosted
`20261214044242` (`initial_assessment_flow`). Current authority is `mutual-v8`,
37 source migrations. Added private area-count helper, paid-depth wrapper under
the account lock and owner snapshot refinement entitlement. Existing core writer
is no longer service-executable; only guarded `commit_assessment` is.
Member/anonymous execution of private helpers/writers is denied. Owner read keeps
invoker RLS. Official schema generation exactly matches the checked-in type body.
No profiles, answers, payments or Auth/SMTP settings rewritten. Existing migration
timestamp mismatch/reconciliation warning still applies.
