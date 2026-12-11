# Trust and privacy (M09) — integrated lifecycle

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
`SUPABASE_SERVICE_ROLE_KEY` must be configured server-side. It is not exposed by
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
