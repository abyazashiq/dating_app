# Primary audited-fix integration — 2026-12-13

F03 `656704d`, F04 `d9886ff`, F02 `93927df` integrated. Primary wired
bounded private arrangements after account-version snapshots, regenerated hosted
types, added settings link, and applied locally tested migrations 32/33 remotely.
Forward v6 fixes expired relocation windows and UTC-day cache authorization.

Passed: production build then standalone typecheck, lint, full DB smoke,
arrangement pure/SQL, 1,042 incremental oracle transitions/13 SQL commits,
communication two 33-file replays, games, 46 rights assertions.
Hosted Auth browser smoke passes A/B login/supply/reciprocal recommendations and
free/no-supply/cross-user profile denials. Additive seed complete; journal retained.
Read-only security review found no confirmed exploit; correctness review found
expired relocation windows, fixed with explicit date and forward model migration.

See `../FIX_EXECUTION.md` for requirements-first evidence and remaining provider,
license, human-review, release and history-reconciliation limitations. No complete
submission or HTTPS acceptance claimed.

## Continued HTTPS provider pass

`scripts/smoke-hosted-auth.ts` now supports opt-in `SMOKE_OWN_DATA=true`.
Actual production check passed mounted draft controls/discard, no-store own
arrangements/export and cross-origin/owner-injection rejection, without saving
A/B declarations. Export records a real request; it is not a zero-write operation.

New explicitly confirmed one-shot `scripts/smoke-hosted-private.ts` passed:
two new randomized invite-gated fictional Auth identities, mounted save/reload,
same-revision concurrent saves (one winner), populated REST RLS/direct-write
denial, actual PNG normalization/private JPEG/no-store/outsider denial, export,
wrong-password rejection, actual deletion with retained media, verified Storage/
Auth cleanup, declaration/media purge and stale-access denial. Both disposable
identities were erased through application endpoints, never admin-reset.
No original evaluator state/passwords/credits were changed.

Notice investigation verified exact npm gitHeads but could not recover two full
notices; `../licenses/UNRESOLVED.md` records rejected sources. README/map/submission
status reconciled against current observations. Full lifecycle remains open.

Post-change gates passed: lint, content/docs validation (61 local links),
host-limit check, production build then sequential standalone typecheck.
`git diff --check` passed; both private journals and `.env.local` confirmed ignored.
No application runtime or schema change in this pass; no manual redeployment
required solely to execute these owner-side scripts.

## Owner-requested three-flow pass

New journaled pair/staff/retry fixtures prepared; actual authored pair assessments
passed without injected memberships or scores. HTTPS demo checkout/concurrent
duplicate payment and mutual interest passed (one grant/member and one connection,
two reservations). Actual game create failed due to the adapter's use of a drained
original request. Fixed to use the guarded callback request and added regression
to `smoke:games`; reviewed installed Next route guidance.
All local gates passed including build then standalone typecheck; live redeploy/
resume remains pending at this checkpoint.

HTTPS admin retry of a deliberately interrupted pending deletion passed: writing
intent blocked readiness, truthful no-write acknowledgment, member/moderator denial,
admin recovery, actual Auth absence, cleanup receipt/audit and idempotent repeat.
No actual shared-provider outage or backoff bypass claimed. Retry subject erased.

The game fix was actually deployed (`5yhZ1iMThtZqqnHMSHSPw5YJcAUJ`, source
`5e75452`). Resumed same-fixture lifecycle passed all six mechanics/reveal/WHY,
chat/dedup/browser reload and exactly-once bilateral qualification. A later
uncategorized sixth-mechanic check stop resumed from its revealed saved round
without reset and passed; stage/error-kind diagnostics improved.
Moderation then passed actual report/role denial/audit/suspension/closed access
and suspended export. All remaining new pair/staff identities erased through
reauthenticated app deletion. Original A/B final HTTPS smoke passes fresh.
`LIVE_FLOW_CHECKS.md` records actual scope, remaining edges and owner human-review
exclusion; no claim that every scene/action/provider failure mode was covered.
