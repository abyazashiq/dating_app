# Observed verification — local handoff

## Public signup — 2026-12-14

Owner changed policy; source `1e5c234` deployed to HTTPS. No invitation field or
database signup requirement. Pending-email accounts denied member RLS/RPC;
confirmation activates only pending, not suspended/deleted. Server separately
checks confirmed email. Local 35-migration signup suite, full DB/communication/
trust/rights/game/media-authority tests, lint/content/docs/host-limit/build then
sequential typecheck passed in documented scopes.
Actual Auth no-invite signup link generation, unconfirmed-password-login denial,
real token confirmation/activation, HTTPS new-user identity and its own verified
deletion passed. No email inbox delivery claim. HTTPS 320/390/1280 no-invite UI
and intercepted synthetic signup metadata checks passed. Actual original A/B
login/supply/reciprocal discovery/zero usage and authorization denials pass on v7.
Details: `PUBLIC_SIGNUP.md`.

## Account-entry polish — 2026-12-13

`AUTH_UX_IMPROVEMENTS.md` records requirements-first scope. Source `b4ff6c8`
deployed to actual HTTPS. Pure date/password, lint/content/docs/host-limit/notices,
production build then sequential typecheck passed. Mounted browser checks at
320/390/1280 passed on both production localhost and HTTPS: local strength,
show/hide/mismatch, direct-year DOB/invalid dates/required fields/legal links,
no overflow/runtime errors. Real A login/read-only profile labels passed;
checkout presentation/receipt checked with explicitly mocked isolated order
responses and no actual order/payment/profile save. Public signup/invite removal
and data cleanup were not implemented or implied.

## Requested three HTTPS flows — observed after game fix

See `LIVE_FLOW_CHECKS.md` for the full matrix and limitations. Source `5e75452`
was actually deployed/aliased after a live game HTTP500 exposed drained-request
handling in the game adapter. Regression added to `npm run smoke:games`.
The resumed same-fixture checks passed:
- Real sufficient supply → actual demo checkout/concurrent duplicate payment →
  one membership/grant per member; mutual concurrent interest → one connection/
  exactly two reserved credits.
- All six mechanics: independent answers, actual pre-reveal REST denial,
  reveal/WHY; mind three-round completion, adventure arrangement consent,
  perspective action; other activities explicitly closed after their tested round.
- Persisted reciprocal chat, duplicate UUID dedup, mounted browser reload;
  reciprocal participation and independent qualification, exactly one consumed
  credit/member, no duplicate consumption on repeated confirmation.
- Report → denied member moderation → moderator action/audit → suspended target,
  closed connection and denied sends/game/discovery. Suspended own export passed.
- Controlled interrupted pending-deletion recovery: upload barrier, member/
  moderator denial, truthful no-write acknowledgment, real HTTPS admin retry,
  cleanup/auth receipts, Auth absence, audit and repeated completed-job safety.

All five newly created flow identities were erased through application deletion/
recovery; original A/B final independent HTTPS smoke again passed login/supply/
reciprocal discovery, zero connections/reserved/consumed credits and denials.
No reset, regrant, real gateway or provider-outage sabotage. Actual outage/unknown
write reconciliation/backoff remain distinct; human review excluded by owner.

## Current supersession — 2026-12-13

Source `4f87560` built and deployed via authorized Vercel CLI on Hobby, Node24,
iad1: https://common-ground-evaluation.vercel.app. Production build succeeded
from 432 uploaded files; private/env/worktree files explicitly excluded.
Actual HTTPS browser checks passed:
- Independent A/B Auth login, session persistence, sufficient supply and bilateral
  recommendations; A/B still unconnected, no reserved/consumed credits.
- Cross-user private profile REST denial, free discovery denial, genuine no supply.
- 390px mobile, 1440px desktop and 320px dark: public routes, keyboard focus, no
  overflow/runtime errors, manifest, actual service-worker allowlisted cache and
  neutral offline fallback for private navigation; private API denial/no-store.

Local root gates: lint, content/docs/host limits/seed checks, production build then
standalone typecheck; full 33-migration DB smoke; arrangement pure/SQL; incremental
1,042 oracle transitions and 13 SQL commits; communication two replays; games
1,086 SQL/pure parity comparisons; rights 46 assertions.
All 62 hosted public tables have RLS, anon public execute zero, authority v6.
Seed complete, 34 accounts/31 memberships/32 assessments/one aggregate release.
These observations supersede historical partial seed/support/types/deployment
claims below. Full lifecycle/provider media/privacy/concurrency, email delivery,
manual PWA install, human review and provenance gaps remain; no final acceptance.

## Continued real HTTPS private-data checks — 2026-12-13

`SMOKE_OWN_DATA=true` with `scripts/smoke-hosted-auth.ts` passed own declaration/
no-store reads, mounted date/city drafts discarded on reload, rejected cross-origin
and injected-owner writes and own export. A/B answers/declarations/credits and
connection state were not changed; export recorded a real privacy request.
Initial harness locator failure used an overly exact name for a wrapping native
select label; corrected to its computed accessible-name prefix, then passed.
No product save failure or provider outage was claimed from that harness failure.

One actual `scripts/smoke-hosted-private.ts` run passed, with explicit
`SMOKE_DISPOSABLE_CONFIRM=create-and-delete-new-fictional-fixtures` and exact
production `SMOKE_BASE_URL`. This is **one-shot**, not a default repeated smoke:
it creates `private/provider-smoke.credentials.json` exclusively before Auth
calls, refuses existing journals and never recreates erased identities.

Observed:
- Two new randomized fictional adults accepted through the existing invite,
  real browser Auth; no membership grants or fabricated scores.
- Mounted declaration save/reload; two same-revision concurrent writes produced
  exactly one success/one conflict, advancing version once.
- Actual populated table returns own row, no outsider rows, direct owner PATCH
  denied; server save remains version-authoritative.
- Actual provider upload of synthetic PNG pixels, normalized JPEG signature and
  stripped EXIF; own binary `private, no-store`, outsider 404, public URL denied.
- Own export includes declarations/account; wrong-password deletion denied with
  declarations intact.
- Both disposable reauthenticated own deletions returned completed; independently
  verified Auth absence, missing stored image, zero media/declaration rows and
  denied/empty stale-token access. No cleanup receipt was manufactured.

Both new disposable identities were erased; original evaluator fixtures remained
untouched. The private journal remains intentionally retained. This does not
prove suspended rights, in-flight upload failures/retries, payment/connection
races, all game/chat journeys, moderation or manual install/email delivery.

## Current audit snapshot — 2026-12-12

`COMPLETION_AUDIT.md` supersedes stale blocker statements below. Modern secret
and support env are now supplied; actual database/Auth admin access passed.
31 hosted migrations and generated types exist. Actual seed was interrupted by
restart: read-only provider counts were 28 Auth/app accounts, 25 bootstrap
memberships, 18 assessment sessions and 4,009 response revisions; no approved
aggregate release. This is partial initialization, not completed seed/journeys.
Support contact still needs UI wiring. No real HTTPS deployment/push observed.
Historical local/initial-provisioning evidence below retains its original scope.

## Hosted provisioning continuation — 2026-12-11

See `HOSTED_SETUP.md` for 31 actual hosted migrations, all 61 public tables with
RLS, private bucket, 120 isolated research rows, generated types and three actual
anonymous REST denials. Zero application accounts; no Auth seed or deployment.
Ignored `.env.local` now exists but server key and support contact remain absent.
The historical local checkpoint below predates this provisioning.

Owner-directed key update: private clients/seed now require `SUPABASE_SECRET_KEY`
(`sb_secret_…`); actual public configuration has the modern publishable prefix.
Offline missing/legacy seed rejection and mocked SDK database/Auth admin checks
passed. Lint/build/sequential typecheck/content/docs/host-limit checks passed.
Actual secret remains unconfigured; no hosted secret-authentication pass claimed.

## Final integrated local checkpoint — 2026-12-11

Scope: integrated completion wave, **not hosted acceptance**. The master remained
unchanged. All domain commits are integrated; current source inventory is checked
by `validate:docs`, not manually counted from historical reports.

| Gate | Observed result |
|---|---|
| `npm ci` | Passed: 451 added / 452 audited, zero reported vulnerabilities; ESLint 9 deprecation warning remains |
| `npm run lint` / `npm run build` | Passed; Webpack production compilation, types and route generation include all new privacy/preview/interest/game routes |
| `npm run typecheck` after build | Passed sequentially |
| `validate:content` / `validate:docs` | Passed: 240 exact keys, 244 current questions / 263 versions, 24 scenes / six mechanics; all 47 checklist IDs, 22 queue rows, 30 SQL files, 56 MD link checks and public module aliases |
| `check:seed` | Passed: 26 legacy-version fixture plans, >=222 responses / eight domains, real A/B fit/rank, no fake score insertion |
| `smoke:scoring` / `smoke:content-flow` / `smoke:typed-matching` | Passed: boundaries/unknowns, short authored path, real typed conditional reunion/schedule pipeline and historical-kind separation |
| `smoke:db` | All 30 migrations applied to disposable PostgreSQL; ledger, supply/allocation, current-model media, publishing, RLS and upload-intent barriers passed |
| `smoke:communication` | Pure UUID/draft checks and two fresh 30-migration replays passed; 123-message catch-up, both withdrawal/acceptance schedules, outsider and notification denial |
| `smoke:games` | Passed: 1,086 scalar/set/malformed SQL/pure comparisons, delayed-response authorization vectors, forward upgrade, hidden answers/reveal, revocation and session cascade |
| `smoke:rights` | 46 assertions passed: suspended own rights, scoped raw pack purge, repeat withdrawal, guard-to-lock deletion injection, admin retention |
| Assessment SQL / trust integration | Mixed-version typed persistence smoke and all 76 trust integration assertions passed |
| `check:host-limits` | Passed: 4 MiB plus multipart allowance fits documented default Vercel limit, no paid/beta option |
| `smoke:browser` on production localhost:3210 | Passed at 390/1440/320px, small dark/reduced motion, public/auth/legal routes, keyboard/no overflow, manifest/SW, neutral offline private navigation and anonymous private-API no-store denial |
| Client/Git checks | No privileged key/job/admin identifiers in browser JS; no tracked local env/credential-journal paths; no master diff from `e9599e8` |
| `npm run notices` | 538 entries / 216 notice texts, 11 unresolved installed notice gaps after 3 reviewed recoveries |

The first new offline browser assertion observed a native error page. A targeted
worker/cache diagnostic and full fresh-context rerun passed; the gate now waits for
worker readiness and asserts worker-served fallback plus unchanged cache contents.
Another complete three-viewport run passed. Cause of that first transient result
was not conclusively reproduced; do not reinterpret it as a hosted install pass.

No `.env.local`, actual Auth/Storage seed, provider deletion/upload, concurrent
hosted clients, GitHub push, HTTPS deployment or evaluator passwords were created.
Remaining functional scope and external gates are in `REMAINING_WORK.md`.

## Historical checkpoints

The sections below preserve intermediate/original observations. Statements that
features were missing describe those checkpoints, not the latest integrated state.

## Completion-wave checkpoint — 2026-12-11

Primary changes (before isolated domain follow-ups are integrated):

| Gate | Observed result |
|---|---|
| `npm run validate:docs` | Passed: 47 master IDs, 22 queue rows, local links and handoffs |
| `npm run smoke:scoring` | Passed boundaries and typed sets/ranges/calendar intervals/unknown conditions |
| `npm run smoke:content-flow` / `npm run check:seed` | Passed actual-content path and 26 offline fixture plans |
| `npm run validate:content` | Passed 240 keys / 243 questions / six mechanics / 24 scenes |
| `npm run smoke:db` | Passed 23 migrations, preview/publish/stale-version/helper denial and exposure cap |
| `npm run lint` | Passed after validator's reserved `module` variable was renamed |
| `npm run build` | Webpack production build passed including profile preview |

An initial exposure fixture omitted required `scores`; test setup was corrected
to the actual schema and the complete database smoke rerun passed. No provider
result is implied. Rerun all gates after domain-agent integration.

The original report below preserves historical local-handoff evidence/limitations.

### Integrated communication/rights/game checkpoint

- Integrated `0e8ccda` → `fe4ff19`, `5140f3c` → `e5e14b9`, and `76b48d4` → `4f5f032`.
- `smoke:communication`: optimistic pure assertions and two full 24-migration
  PostgreSQL replays passed, including 123-message catch-up and both withdrawal/
  acceptance orderings. These are sequential schedules, not concurrent clients.
- `smoke:games`: pure rules/SQL parity, bilateral permission and RPC/REST
  revocation tests passed. Typed-set/delayed-read follow-up is not yet integrated.
- `smoke:rights`: 35 PostgreSQL assertions passed against integrated migrations.
  Existing 76 trust integration assertions also passed.
- `smoke:db`: all 27 then-integrated migrations passed, including distinct
  viewer exposure, shared allocatability, v3 photo rejection under current v4,
  profile publishing, ledger and upload-intent barriers.
- `check:host-limits`: maximum 4 MiB image plus multipart overhead fits documented
  default Vercel limit; no hosted upload or paid/beta opt-in claimed.
- `notices`: 538 dependencies / 216 unique texts; 3 gaps recovered, 11 unresolved.
- `.env.local` remains absent. No hosted migration/seed, live credentials,
  GitHub push or HTTPS application deployment was performed.

Current live scope is `REMAINING_WORK.md`; baseline limitations below are history,
not a claim that integrated outgoing interests/media/consent fixes are missing.

**Date:** 2026-12-11. **Scope:** integrated local source, not a live submission.
The owner selected local handoff first. `FEATURE_CHECKLIST.md` preserves incomplete
P0 items. Module progress reports are historical handoffs, not current global gates.

## Passed

| Command / check | Observed result |
|---|---|
| `npm ci` | Clean install; 451 added/452 audited, zero reported vulnerabilities. ESLint 9 emits a deprecation warning |
| `npm run typecheck` / `npm run lint` | Passed |
| `npm run build` | Next 16.5.1 Webpack production build passed, including private/admin/API routes |
| `npm run validate:content` | 240 exact keys/40 dimensions/eight macrodomains; 243 prompts/complete coverage; 24 game scenes/six mechanics |
| `npm run smoke:scoring` | Boundaries/unknowns/private reasons, restricted gates, zero priority, schedule conflicts and unequal optional-coverage regression passed |
| `npm run smoke:content-flow` | Actual content/evidence/readiness/scoring pipeline: 15 prompts plus 19 explicit fixture declarations; not a measured human completion time |
| `npm run check:seed` | 26 plans, ≥222 responses/eight covered domains; real A/B fit/top-rank; free/mod untouched; live mode refused; research contract assertions |
| `npm run smoke:db` | All 20 migrations and selected transaction/access/privacy invariants passed in disposable PostgreSQL |
| `node --import tsx src/modules/assessment/smoke-db.ts` | Assessment/inference migrations, service-only commit, stale/idempotent/hash conflict, branches/withdrawal/owner RLS passed |
| `node src/modules/games/smoke.mjs` | Mechanics, hidden choices/RLS, bilateral permissions, reveal/branches/skip/advance/pause/arrangement, opaque notifications/RPC limits passed |
| `node --import tsx src/modules/trust/checks/integration-smoke.ts` | 76 integrated SQL assertions passed |
| `npm run smoke:browser` against production `next start` | Passed at 390×844, 1440×1000 and 320×740 dark/reduced-motion: public/auth/legal routes, no overflow/runtime errors, keyboard focus, manifest, actual SW activation/public offline cache and anonymous private-API denial |
| Client bundle scan | No `SUPABASE_SERVICE_ROLE_KEY`, `JOB_SECRET` or `createAdminClient` matches in `.next/static/*.js` |
| `npm run notices` | Final lockfile inventory: 538 entries/214 notice texts; 14 installed root-notice gaps explicitly disclosed |

Screenshots are ignored local artifacts under `private/screenshots/`, not evaluator
credentials or an authenticated hosted walkthrough. Playwright browsers are in the
approved external tooling directory, not application infrastructure or Git.

## Disposable database evidence

The smoke creates local Auth/Storage **metadata fixtures**, then runs actual
migrations. It does not contact Supabase and cannot prove provider behavior.

- Honest fixture availability, suppressed no-supply/no-checkout and persisted waitlist.
- Free discovery denial, bounded persisted batch, independent mutual interests.
- Owner-only order/payment, server price, immutable delivery snapshot and repeated
  payment grant once.
- Canonical pair/two reservations, credit release/consume/restore/expiry and later
  requalification. Positive confirmation without reciprocal participation is denied.
- Chat deduplication, participant access, third-account/private-row RLS, no role
  escalation, closed send denial, removed-account old-JWT denial.
- Arbitrary rate scopes rejected; no per-URL/UUID counter rows.
- Upload intent blocks storage receipt/deletion claim/Auth cascade until worker
  acknowledgment; browser cannot forge intents.
- Expired historical credits do not block a new eligible package.

These are mostly sequential checks, not hosted multi-client load/race proof.

## Security boundaries

Read-only audit found no confirmed Critical/High auth, IDOR, cross-cohort or
pre-reveal disclosure blocker in inspected source. Two Medium findings were fixed:
unbounded rate scopes and uploads racing erasure. Local regressions cover both.
This is **not** security certification.

Configured services reject incompatible evaluation/payment flags and unsafe
non-loopback application URLs at startup. HTTPS uses Secure, SameSite=Lax SSR
cookies. The selected official browser SSR pattern needs browser-readable cookies;
HttpOnly session storage is not claimed.

Uncertain/crashed uploads can block erasure until operator-verified worker/provider
quiescence and cleanup. A timeout is never proof that an upload stopped.

## Not observed / not complete

- Hosted Supabase/schema/RLS/Auth/Storage and official generated DB types; no hosted
  migration/seed or valid evaluator credentials.
- Real signup/email recovery, paid/free/outsider sessions, cross-device chat/game,
  browser upload, provider deletion/retry and live concurrency smoke.
- Public HTTPS hosting/install, GitHub repository/push or submission.
- Complete typed date/set/range/ranking elicitation, complete shared-feature game
  relation graph and dedicated pending-interest listing/withdrawal management.
- Exact upstream copied-source revision reconstruction/root-notice gaps and legal
  review. No compliance/originality-clearance certification.

Without backend configuration, private APIs return structured unavailable responses.
No mock or localStorage entitlement/login substitutes for persisted business state.
