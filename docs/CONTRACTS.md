# Shared contracts v1

Public registration (2026-12-14): signup metadata is DOB/adult/versioned
terms/privacy consent only; no invite code. Accounts may be `pending_email`;
existing active-only member RLS/RPC guards deny that state. Auth-confirmation
trigger activates only pending accounts, never suspended/deleted ones. Server
guards independently verify confirmed email. Signup remains independent of
simulation-only payment configuration. Decision authority is now `mutual-v8`.
Owner-approved initial assessment is five distinct active answered prompts per
macroarea A–H (40 total), excluding restricted/consent-only topics and skips.
GET/POST assessment include `initial` area progress and server-owned
`refinementUnlocked`. Recap transport is deferred until initial completion.
Readiness combines this threshold with the existing essential-position review.
New optional detail beyond a free area's five answers requires activated
non-revoked membership; edits/removal/withdrawal remain free. SQL repeats the
paid-depth gate under the account lock and checks initial counts at readiness use.

Controlling references: master sections 3.4, 6.2, 15, 16.

- Imports use `@/` for repository root.
- Shared Zod schemas live in `src/contracts/index.ts`.
- Supabase server helper: `createClient` from `@/lib/supabase/server`
  (official starter cookie-bound client; await it).
- Browser helper: `createClient` from `@/lib/supabase/client`.
- Core server guard will export `requireActor()` from `@/src/core/auth`.
  It returns `{ id, role, cohort, mode }` or throws an HTTP-aware error.
- Core transport exports `handleApi(handler)` from `@/src/core/api`.
  Handler receives `{ actor, request, requestId }`, returns serializable data.
  It handles authentication, origin checking, errors, no-store, and DB rate limits.
- Business state lives in Postgres; never localStorage authority or mock responses.
- DB RPCs called through authenticated cookie client derive `auth.uid()`.
- Primary owns shared types. Domain-local types may be added under module/types.ts.
- Server services/repositories import `server-only`; pure math/content must not.
- IDs UUID, UTC timestamps, integer paise; errors use master Result envelope.

## DB integration convention
All tables in public schema with deny-by-default RLS; raw private state owner-only.
Privileged transitions via fixed-search-path definer RPC, PUBLIC execute revoked.
SQL files allocated `20261211` + 6-digit module sequence, e.g.
`20261211010000_identity.sql`, `20261211050000_membership.sql`.
Foreign keys to later module tables deferred to integration migration.

## Ownership and dependencies
Identity owns accounts/profiles/preferences/consents/regions/invites.
Assessment owns definitions/responses/evidence and inference via coordinated packet.
Membership owns plans/orders/payments/memberships/credit entries/reservations.
Connections owns interests/connections/participants/qualification; calls credit RPC.
Games/chat own their tables; participants checked against connections.
Trust owns blocks/reports/privacy and moderation; blocks must gate all pair access.
Primary resolves seams rather than agents creating duplicate tables.

No interface is frozen as implemented merely by this document. Agents must report
actual export signatures in progress reports for primary integration.

## Integrated transport decisions
- Assessment uses `GET/POST /api/v1/assessment` with a validated discriminated
  command (`answer`, `reopen`, `consent`, `correction`) and optimistic revision/
  idempotency key. Reflection uses `/reflection` and `/features`. These replace
  the proposed separate session/action paths while retaining persisted semantics.
  Internal reads use parameterless `read_own_assessment_snapshot()` under the
  authenticated owner's RLS and one MVCC statement. Evidence stays server-only;
  no cross-user/private response cache or transport change.
- Game actions use `/games/{id}/{action}` and
  `/games/{id}/rounds/{roundId}/{answer|skip}`; public game service is
  `src/modules/games/index.ts`, client UI barrel is `src/modules/games/ui`.
- Matching recomputation accepts only the server-derived `Actor`, revalidates the
  account and uses a bounded service-role shortlist. Raw candidate feature states
  never leave the server. Cache entries carry both profile versions; SQL rechecks
  versions, age/cohort/status/preferences/block/capacity on each use.
- `POST /availability/refresh`, order creation/payment and discovery refresh invoke
  recomputation. GET does not create batches, grant credits or reconcile state.
- `/media/profile` lists own safe metadata and accepts bounded multipart upload;
  `/media/{id}` GET is an authorized JPEG binary stream (not a Result JSON payload),
  and DELETE is a Result envelope. No public/signed URL or Next image-cache path.
- `handleApi(handler, { maxBodyBytes? })` defaults to 64 KiB and checks actual
  streamed bytes; media alone permits 4 MiB plus 64 KiB multipart overhead.
- Mutating cookie requests require matching Origin. Direct Supabase mutation RPCs
  also enforce fixed rate scopes internally; HTTP guards are not the only boundary.
- Account activity is explicitly marked by `POST /me/activity`, never a GET effect.
- Versioned demo plan configuration is admin-only `POST /admin/plans`; previously
  purchased price/credit/delivery snapshots remain unchanged.

## Completion-wave matching contract

- Current `mutual-v6` retains directed typed set/range/interval acceptance. A numeric range
  means the whole actual interval must fit; overlap must be explicitly requested.
- Conditional rule IDs are allowlisted: `set_overlap` (`values`),
  `range_overlap` (`min`,`max`), `timeline_overlap` (`earliest`,`latest`, ISO dates).
  Unknown/invalid conditions remain unresolved, never implicit acceptance.
  Explicit empty allowed sets mean rejection; empty actual sets mean unknown.
- Empty sets, invalid/reversed dates and open-ended date bounds cannot establish
  known overlap. Different leisure interests remain unknown, not incompatibility.
- `matching_model_version()` is SQL's current model authority; default score/
  recommendation versions and all use-time guards change together in migration
  121300/121600 and `20261212175333_bilateral_arrangements.sql`. Old v2/v3/v4
  records cannot authorize introductions or recommendation-based private images.
  V5 is also historical: `20261212181850_current_arrangement_windows.sql`
  bounds calendar authorization at next UTC midnight.
- `GET /profile-preview` returns the owner's allowed core profile and both current/
  available story statements. `POST` accepts `{published,version}`, locks the
  account, rejects stale edits and advances profile version. Publishing is off by
  default; confirmed/shareable positions alone do not publish. Six fixed ordinary
  topics are allowed. Discovery exposes them only through authorized paid cards.
- Allocation caps recipients at 20 distinct viewers in seven days by default.
  A private evaluation config row serializes new batches. Fair exposure is only a
  tie-break after fit; stored ranks use the same ordering as selection.
  Supply/checkout and allocation share `internal_candidate_allocatable`; valid
  pending-interest pairs are excluded. Repeated presentations to the same viewer
  are not counted as new reach.
- `GET /connections/interests` exposes only the owner's latest 100 outgoing
  records. Incoming interests remain invisible to preserve independent consent.
  Withdraw requires both opaque interest ID and current recommendation ID, so a
  delayed retry cannot withdraw a later interest reusing the pair row.
- Chat adds ascending `afterTime`/`afterId` catch-up (50 per page, 500 per visible
  tick), separate from backwards pagination. Send responses never advance the
  history cursor. Client UUID pending/failed drafts stay in memory only.

## Rights-only authorization

`requireRightsActor()` is intentionally separate from active dating `requireActor`.
Only explicit privacy/export/deletion/status and research-consent routes opt into
`handleApi(...,{auth:"rights"})`. SQL uses `privacy_require_actor` and narrow own
projections for active/suspended evaluation accounts; deleted tombstones remain
denied. No profile/chat/game table RLS is relaxed. Research grants still require an
active account; suspended access permits withdrawal, not new processing consent.
`identity_set_consent('research',...)` delegates to the single research authority;
other broad purposes are rejected in favor of actual per-pack controls.

`/privacy-rights` is outside the member layout so suspension does not hide rights.
`/admin/privacy` and its worklist/retention endpoints require administrator—not
merely moderator. Retention is a bounded explicit operator action, not a scheduler
or an instant-erasure promise; uncertain uploads and failed jobs are retained.

## Private bilateral arrangements (F02)

`GET/PUT /api/v1/me/arrangements` and `/profile/arrangements` are own-only.
Structured schema version 1 separately stores household division, financial
plans and up to three city/moving-window alternatives. Null means unknown, an
empty list means none permitted. `PUT` requires current `profileVersion`, locks
the account and advances that version. No direct owner table writes.
Recompute snapshots profile versions before loading private declarations and
evaluates only common independently selected alternatives. Hard boundaries and
SQL reciprocal city rules remain authoritative; no fit/coverage boost or partner
data projection. Alternatives never enter discovery stories, notifications,
research or game personalization. Own export includes `matchingArrangements`;
deleted status immediately purges it. Modern secret/private clients and SSR/
browser clients now use the official generated `Database` type.
