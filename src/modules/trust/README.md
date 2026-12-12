# Trust and privacy (M09) — integrated lifecycle

Primary follow-ups: 121700 revalidates consent eligibility while holding the account
lock. 121900 provides `/api/v1/privacy/topics` for rights-only own optional-pack
listing/withdrawal, also reachable in `/privacy-rights`. Withdrawal removes scoped
raw history/snapshot/corrections/evidence/states and advances revisions. It cannot
enable topics or write arbitrary suspended assessment state. Content validation
rejects cross-purpose mappings outside that purge scope. `smoke:rights` passes 46
local assertions; provider contention/deletion still needs hosted verification.

## Consent/rights repair (W11–W13)

Additive `20261211121000_consent_rights.sql` follows 120800. The explicit
`handleApi(handler,{auth:"rights"})` option uses verified Auth `getUser()` plus
`privacy_own_actor()`, which returns only the caller's account projection for
active/suspended evaluation accounts. Default `requireActor`, dating policies,
restrictions and `account_is_active()` are unchanged. Deleted accounts and
cross-cohort JWTs fail closed. No service key is used for exports/consent/status.

`/privacy-rights` is outside the active-member layout and provides a usable full
HTTP→service→SQL path for own export, research withdrawal/history, deletion with
fresh password confirmation and request status. Deletion aliases use the same
handler. Export's invalid extra `privacy-export` rate-limit scope was removed;
the existing SQL export/record-export limits and HTTP limits remain authoritative.
Only research consent/history RLS gains owner-scoped suspended access. General
profile, assessment, messages and membership table reads remain active-only.
Own privacy-request RLS now also rejects deleted/stale sessions.

### Operator procedure (manual; no queue infrastructure)

1. An active **admin**, not moderator, visits `/admin/privacy`, refreshes the
   bounded pending work list (100 jobs), checks request age, missing receipts and
   count of writing/uncertain uploads. No Auth IDs, tokens or private upload paths
   are returned. `GET /api/v1/admin/privacy` does not mutate jobs.
2. Review daily while evaluation is operated. Retry via the UI only after
   `nextAttemptAt`; refresh after the time opens. Each POST attempt removes at
   most 500 storage objects, checks all cleanup receipts and only then claims Auth
   erasure. SQL authorizes/audits every retry. A failed dependency remains pending,
   never “complete.” An hour is allowed after cleanup/Auth dependency failures;
   an active Auth-delete lease is 15 minutes.
3. Writing/uncertain upload intents are an erasure barrier, **not** leases that
   expire. Stop the relevant uploader, establish provider/worker quiescence with
   independently verified evidence and inspect/remove late objects through the
   Storage API. Escalate to the operator/provider if that cannot be established.
   There is deliberately no “force clear,” age-out or ordinary UI reconciliation
   action. Preserve the intent and hidden account until safety is established.
4. Escalate a pending request by day 7 and before the proposed day-30 cleanup
   target. Record only request ID, dependency category, next action and review
   date in the operator's access-controlled record, not profiles/passwords.
   An unresolved upload/dependency means the target is **not met**, not permission
   to invent a completion receipt.
5. Run the confirmed retention batch in `/admin/privacy` daily. The admin-only
   `POST /api/v1/admin/privacy/retention` removes at most 500 records per scope:
   completed privacy receipts and app audit events older than 30 days; resolved
   safety cases older than 90 days without active restrictions (and their action
   prose). Pending/blocked jobs and active safety restrictions are never removed.
   Repeat bounded batches while a scope returns 500. No automatic scheduler is
   configured. Provider operational/security logs should be configured to 30 days
   separately where supported; verify actual provider backup/log retention with
   the operator, rather than claiming application SQL erased them.

Observed local regression command: `npx tsx src/modules/trust/checks/rights-smoke.ts`.
It applies the full ordered migration chain to disposable PostgreSQL and checks
active/restricted/suspended exports, withdrawal, owner/outsider RLS, stale deleted
tokens, suspended deletion initiation, admin-only status and bounded retention.
It does not exercise real Auth password verification, provider storage or browsers.

`20261211120400_trust_integration.sql` supersedes the initial scaffold's pending
integration boundaries. It depends on the actual identity, assessment, inference,
matching, membership, connection, games/chat and primary 120000–120300 schemas.
Primary's 120500 active-account restrictive policies remain a required companion
for stale-JWT direct-table denial; this module does not duplicate those policies.

Server-only public API: `index.ts`. Routes use the shared authenticated/origin-
checked, rate-limited, no-store `handleApi` transport; RPCs independently derive
the actor and enforce evaluation/staff permissions. No client receives a service key.

## Public services

- `getSettings(actor)`, `updateSettings({notificationsEnabled,focusMode,pauseDiscovery})`
- `blockUser(targetId)`, `unblockUser(targetId)`, `reportUser(input)`
- `getReports(actor)`, `moderate(actor,input)`, `requireModerator(actor)`
- `pairAllowed(a,b)` → caller must be one of the pair.
- `getOwnExport(actor)` → all implemented own-data sections, without a silent row
  cap. Own authored chat/activity text is normalized/redacted; partner rows,
  candidate scores and relational IDs are omitted. Includes exact M02/M03 adapters.
- `requestOwnDeletion(actor,password)` → fresh password check; atomic hide,
  connection closure/release, membership-clock stop/revocation; actual Storage API
  removal, session revocation, typed SQL cleanup/verification and scoped Auth
  deletion in a bounded attempt. Dependency failures remain retryable, not complete.
- `retryDeletion(actor,requestId)` → **admin only**, cookie-bound SQL authorization/
  audit, service-only job claim, scoped hard Auth deletion and verification.

`types.ts` exports local strict Zod mutation schemas. Legal notice content is pure
`legal.ts`; components are under `components/`. No unrestricted profile/admin browse.

## Migration / integration

`20261211090000_trust.sql` requires identity `accounts` per packet M01.
Tables: `blocks`, `reports`, `moderation_actions`, `trust_restrictions`,
`trust_settings`, `privacy_requests`, `privacy_cleanup_receipts`.

**Blocks are `blocker_id` / `blocked_id`, NOT `user_id` / `target_id`.**
Read both directions. `trust_pair_allowed(p_a,p_b)` checks the caller is a participant,
same mode/cohort, account availability, either block and restrictions.
`trust_actor_can_interact(p_user)` checks own status/restriction; it deliberately
does not forbid ongoing chat while paused. Discovery still checks eligibility.

Known context requires an owned recommendation or an existing canonical connection,
not an arbitrary same-cohort UUID or reverse-only recommendation. Historical context
permits safety reporting after expiry/closure. The migration uses real connections
and primary's `internal_release`; it does not duplicate `can_access_connection`.
Blocks acquire sorted pair-account locks, close active connections/activities and
release both unconsumed reservations atomically. Rare multi-pair moderation/deletion
locks evaluation-cohort accounts in canonical order to prevent new-neighbour races.
This is explicitly an evaluation-scale serialization boundary, not a scale claim.
Outbox categories:

- `trust.blocked`: entity = block row ID, already completed by the block transaction.
- `trust.moderated`: entity = report ID; inspect audited action/restriction.
- `trust.paused`: entity = account ID.
- `privacy.deletion`: entity = privacy request ID.

Synchronous closure/gates, not delayed events, are the access boundary. Restrict or
suspend closes affected pairs/activities, releases reservations and stops delivery
clocks. Restore leaves discovery/memberships paused and never reopens a pair.
`trust_restore_credit(report,connection,reason,version)` separately restores only the
reporter's adjudicated consumed credit, with an audit reason and per-reservation/
generation event key. It does not grant the partner a courtesy credit or override
membership expiry. The case UI only lists that report's own connection context.

### Deletion intentionally fails closed

Only deletion-specific code creates a nonpersistent service-role client.
`SUPABASE_SECRET_KEY` (`sb_secret_…`) must be configured server-side. It is not exposed by
the public API. A request is not marked complete merely because it was accepted.
Eleven cleanup scopes are required before any Auth deletion claim:
`identity`, `assessment`, `inference`, `matching`, `membership`, `connections`,
`games`, `chat`, `storage`, `research`, `sessions`.

`trust_purge_known_scopes(request)` actually erases known rows and verifies each
postcondition. Exact assessment/inference adapters erase all their owner tables;
shared immutable content definitions are retained. Closure and `internal_release`
run before connection deletion. Partner balances survive; shared conversations/
activities are erased with the connection as disclosed. Own demo orders, payments,
credits, media metadata, research, profiles, preferences and consent are removed.
Only a non-discoverable FK tombstone remains until Auth deletion cascades it away.
Session receipts follow successful global Auth sign-out; a service-only fallback
can erase/verify only the hidden subject's Auth session/refresh-token rows.
Unsupported dependency access leaves the job pending.

`trust_claim_deletion` returns a subject only with all receipts, leases the job for
15 minutes, and increments attempts. A crashed lease can be reclaimed after expiry.
Incomplete cleanup or an Auth failure stays pending/blocked; an Auth failure has
a one-hour retry window. Admin POST `/api/v1/admin/privacy/retry` triggers another
bounded attempt, including real cleanup instead of merely waiting for receipts.
Each attempt removes at most 500 stored objects via the SDK in batches of 100;
the SQL storage manifest/verification covers every owned object and tracked path.
No direct storage-metadata DELETE is used by application code.
The Auth operation deletes **only the claimed subject**, checks `user_not_found`
afterward, and only then records completion. No hosted Auth/storage deletion has
been exercised in this worktree. There is no configured scheduled cleanup worker.

Report evidence is minimal and moderator-scoped. Erasure explicitly blanks affected
report notes/evidence, redacts related moderation prose, removes subject links and
pseudonymizes audit actors before retaining only case metadata. The completed
privacy job receipt drops its subject UUID. No automatic receipt/log expiry job is
claimed; provider backups follow provider retention schedules.

## Routes

Pages: `/settings`, `/settings/safety?target=<uuid>`, `/admin/reports`,
`/safety`, `/legal/{terms,privacy,community,refund,research}`.
Mutations: POST `/api/v1/blocks`, DELETE `/api/v1/blocks` (body targetId) or
`/api/v1/blocks/{targetMemberId}`, POST `/api/v1/reports`;
GET/POST `/api/v1/privacy/settings`; POST `/api/v1/privacy/export`;
POST `/api/v1/privacy/delete` (alias `/deletion`); GET `/api/v1/privacy/requests`;
GET/POST `/api/v1/admin/reports`; POST `/api/v1/admin/reports/{id}/action`;
POST `/api/v1/admin/privacy/retry`.

`SUPPORT_EMAIL` is optional evaluation support configuration, validated before use.
The shared server-only runtime contact component now reads it at request time on
safety/legal pages. Settings link directly to those contact sections. Only the
validated public mailbox is rendered; missing/invalid values have an honest
fallback. `scripts/check-support-contact.ts` covers malformed/injection inputs.
No operator/contact/company is invented when absent. The owner must supply identity,
contact, retention settings and legal review before live launch.

## Checks

`checks/content.ts` validates notices and input schemas.
`checks/integration-smoke.ts` runs all actual migrations and 76 integration
assertions: context authorization, rollback on failed releases, blocks, moderation,
credit restoration, clock pause/resume, full export/redaction/rate limits, real
metric queries and all 11 SQL cleanup scopes. External Auth/Storage are explicitly
local fixtures, not hosted verification.
`checks/sql-smoke.mjs` is the historical scaffold-only test of platform/trust/research
migrations in ephemeral
PGlite against a minimal identity fixture. Point `PGLITE_MODULE` to an external
installation's `dist/index.js`. It tests SQL/RLS, **not** real Supabase Auth, storage,
Realtime, deployment, email, browser workflows or integrated credit release.
`checks/eslint.config.mjs` is the original module-local lint fallback. Current
module lint uses primary's fixed root config. `checks/tsconfig.json` allows scoped
typechecking independently of unrelated root-script errors.
