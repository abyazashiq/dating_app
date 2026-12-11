# Observed verification — local handoff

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
- `smoke:db`: all 26 currently integrated migrations passed, including distinct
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
