# Trust and privacy (M09)

Server-only public API: `index.ts`. Routes use the shared authenticated/origin-
checked, rate-limited, no-store `handleApi` transport; RPCs independently derive
the actor and enforce evaluation/staff permissions. No client receives a service key.

## Public services

- `getSettings(actor)`, `updateSettings({notificationsEnabled,focusMode,pauseDiscovery})`
- `blockUser(targetId)`, `unblockUser(targetId)`, `reportUser(input)`
- `getReports(actor)`, `moderate(actor,input)`, `requireModerator(actor)`
- `pairAllowed(a,b)` → caller must be one of the pair.
- `getOwnExport(actor)` → **partial**, explicit own-field projections, missing sections,
  1,000-row section cap, partner/shared content excluded, private JSON only.
- `requestOwnDeletion(actor,password)` → isolated password reauthentication,
  immediate `accounts.status=deleted` / `discovery_state=exited`, durable request,
  global refresh-token revocation attempt and local sign-out.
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

Consumers must apply gates to SQL/RLS as well as APIs, including media/realtime.
No dependency on a not-yet-present connections schema or duplicated connection helper.
Outbox categories:

- `trust.blocked`: entity = block row ID. Resolve pair from block row; atomically close
  pair access and release applicable unconsumed reservations via primary's lifecycle.
- `trust.moderated`: entity = report ID; inspect audited action/restriction.
- `trust.paused`: entity = account ID.
- `privacy.deletion`: entity = privacy request ID.

Outbox processing must be idempotent. Synchronous access gates, not delayed events,
are the immediate access boundary. Target currently must be an existing same-cohort
account; primary should additionally validate allowed recommendation/connection
context once those tables/RPCs are integrated.

### Deletion intentionally fails closed

Only deletion-specific code creates a nonpersistent service-role client.
`SUPABASE_SERVICE_ROLE_KEY` must be configured server-side. It is not exposed by
the public API. A request is not marked complete merely because it was accepted.
Eleven cleanup scopes are required before any Auth deletion claim:
`identity`, `assessment`, `inference`, `matching`, `membership`, `connections`,
`games`, `chat`, `storage`, `research`, `sessions`.

Primary's service-only cleanup consumer must actually remove/redact/revoke each
domain's data and verify it before inserting its `privacy_cleanup_receipts` row.
This module records `sessions` only if global Auth sign-out succeeds. Each domain
must deny stale JWT access for deleted accounts in SQL/RLS; refresh-token revocation
alone does not immediately invalidate an access JWT. Do not record an identity
receipt by erasing the account before dependent domain cleanup has been verified.

`trust_claim_deletion` returns a subject only with all receipts, leases the job for
15 minutes, and increments attempts. A crashed lease can be reclaimed after expiry.
Incomplete cleanup or an Auth failure stays blocked, retryable after one hour;
admin POST `/api/v1/admin/privacy/retry` triggers a bounded explicit retry.
The Auth operation deletes **only the claimed subject**, checks `user_not_found`
afterward, and only then records completion. No hosted Auth/storage deletion has
been exercised in this worktree. There is no configured scheduled cleanup worker.

Report evidence is minimal and moderator-scoped. User deletion sets report FKs to
null when accounts are erased, but text can still contain volunteered identifying
information: primary must implement justified retention/redaction before recording
chat/trust cleanup as complete. Keep minimal privacy job receipts under a configured
retention policy; no automatic receipt/log expiry job is claimed.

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
`checks/sql-smoke.mjs` executes platform + trust + research migrations in ephemeral
PGlite against a minimal identity fixture. Point `PGLITE_MODULE` to an external
installation's `dist/index.js`. It tests SQL/RLS, **not** real Supabase Auth, storage,
Realtime, deployment, email, browser workflows or integrated credit release.
`checks/eslint.config.mjs` is a module-local fallback for the starter's broken root
ESLint FlatCompat setup; it does not alter root configuration.
