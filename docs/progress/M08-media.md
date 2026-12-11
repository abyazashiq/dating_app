# M08 private profile media — local implementation handoff

## Security follow-up: upload intents / account-erasure fence

Merged the requested latest `master` before this fix. The following supersedes the
original orphan-failure semantics described further below. No changes to root,
packages, UI, or migration 120400 in this follow-up.

### Files and protocol

- Updated `src/modules/chat/media.ts`: creates a durable unique upload intent under
  the account row lock **before Sharp or any Storage call**. Account deletion uses
  the same account lock when hiding the account. A hidden/deletion-requested
  account cannot start/register another upload, even using a previously checked
  actor. Each intent has exactly one upload attempt; no retry reuses its ID/path.
- New `20261211120800_media_intents.sql`: service-only intent table and narrow RPCs.
  States: `writing` (worker may still upload), `uncertain` (provider may still
  write), `registered` (successful registration and no-more-writes ack atomically),
  `cleanup_pending` (worker has stopped writing; known path needs cleanup),
  `cleaned` (no write attempted, or completed write removed and metadata absent).
  All retain random owner-folder paths. Service-role code has SELECT, not direct
  UPDATE/DELETE grants on intents; authenticated/anon have neither table access nor
  mutation RPC access.
- Validation/begin failure attempts a safe no-write acknowledgment. A successful
  Storage response followed by failed registration first acknowledges
  `cleanup_pending`, then attempts removal and verifies absence before `cleaned`.
  A failed acknowledgment leaves the intent blocking erasure, not forgotten.
- Any unsuccessful/throwing Storage upload is conservatively `uncertain`:
  removing an object at that instant cannot prove a delayed provider write will
  not arrive. Neither age, deletion retry, an empty folder, nor a cleanup request
  clears that state. Crashed `writing` workers likewise do not time out to clean.
- Updated explicitly delegated `src/modules/trust/deletion.ts`: calls
  `trust_media_intents_ready` before any deletion work; checks boolean **true**,
  not merely absence of an RPC error, for storage/session verification.
- New SQL overrides gate storage receipts, deletion claim, and successful finish
  on current intent/storage verification, not stale receipts. The storage manifest
  also finds intent paths with a non-user Storage owner field. Live/uncertain
  intents invalidate storage receipts. Reconciled registered/cleanup-pending
  intents become cleaned only once the manifest is empty.
- Intent FK rows survive ordinary domain purge and remain until actual
  Auth/account deletion. An account BEFORE DELETE guard rejects any non-cleaned
  intent, preventing Auth cascades from silently discarding a live writer.
  Successful Auth deletion cascades the cleaned rows, verified in the local probe.

### Follow-up observed evidence

- `npm run lint`, `npm run typecheck`, `npm run validate:content`: passed.
  An initial typecheck was run concurrently with `next build`, and failed with
  disappearing generated `.next/types` files; standalone rerun passed. These two
  commands share generated files and should not be run concurrently.
- `npm run smoke:db`: all migrations including 120800 and existing assertions
  passed in PGlite without a Storage schema.
- `npm run build`: passed, including a final rerun after all code changes.
- Temporary `scripts/.media-intents-smoke.ts` (removed after execution), run with
  `npx tsx scripts/.media-intents-smoke.ts`, passed against all actual migrations
  and mocked Auth/Storage tables:
  - intent-before-deletion: empty folder cannot create receipt; stale receipt
    cannot authorize claim; delayed write then failed registration retains path;
    non-user Storage owner is found; failed cleanup cannot verify;
    worker acknowledgment + verified removal permits purge/claim/Auth completion;
    intent stays until actual Auth cascade and no new intent can start afterward;
  - deletion-before-intent: new intent denied;
  - uncertain write: even 10-year-old timestamps, expired processing window,
    empty Storage, and worker cleanup acknowledgment cannot authorize receipt,
    claim, successful finish, or Auth cascade;
  - successful registration updates intent atomically; registered/cleaned IDs
    cannot be registered again; pre-Storage validation failure can acknowledge
    no-write cleanup; browser/table and mutation privilege boundaries deny access;
  - installed Sharp decode/re-encode, <=1600px, EXIF absent, pixel-limit rejection.
  These are deterministic local SQL **interleaving/state assertions**, not a
  parallel hosted-worker or actual provider-network concurrency test.
- Existing broader `npx tsx src/modules/trust/checks/integration-smoke.ts` could
  not reach its tests: its preexisting order fixture omits required `active_days`
  (NOT NULL). Not changed under this assignment; primary should repair the fixture.

### Operational limits / rollout requirements

**Drain old pre-intent upload handlers before allowing erasure on the upgraded
deployment.** Existing old-version requests cannot be retroactively discovered
from Postgres. This migration cannot fence a worker running the previous code.

There is deliberately no automatic timeout/reaper or UI to force-clear
`writing`/`uncertain`. They may block erasure indefinitely if a process dies or a
provider upload outcome is unknown. Explicit operator reconciliation must first
prove the old worker and provider request can no longer write, then remove any
objects and verify absence before a privileged reviewed state repair. No
time-based/empty-folder-only repair is safe; no such force-clear RPC is exposed.
`cleanup_pending` has a no-more-writes acknowledgment and can be safely reconciled
by the existing explicit deletion retry path. Registered/cleaned intent history
is retained until account erasure; no per-intent retention worker was added.

This is safety over availability, not a claim of guaranteed completion. No remote
migration, real Storage request, hosted Auth deletion, HTTP fault injection, or
deployment verification was performed. Existing service credentials remain
trusted; a privileged operator bypassing these checks is outside the fence.

Lesson request for primary: cross-system erasure needs a durable writer fence, not
just an empty-bucket observation, and ambiguous provider failures must not be
turned into success by retries/timeouts. Avoid parallel Next build/typecheck
because they mutate/read the same generated type directory.

## Owned files / integration

- `src/modules/chat/media.ts`: server-only `listProfileMedia()`,
  `uploadProfileMedia(request)`, `deleteProfileMedia(id)`,
  `streamProfileMedia(id)`. Each independently requires the current actor and uses
  fixed DB rate-limit scopes (`media:read` 120, `media:mutate` 20), not per-ID scopes.
- `src/modules/chat/media-ui.tsx`: named client export `ProfileMediaEditor()`.
  Primary should insert this on the profile page. No profile/identity, shared index,
  contracts, matching, package, or root files changed.
- `app/api/v1/media/profile/route.ts`: own safe ID listing and multipart upload;
  `handleApi` body limit 5,308,416 bytes, including multipart overhead.
- `app/api/v1/media/[id]/route.ts`: custom binary GET with structured safe errors;
  owner DELETE uses `handleApi` for origin checks and JSON envelope.
- `supabase/migrations/20261211120600_private_media.sql`: run after 120500.
  Creates private bucket only when both Storage tables exist; no remote migration
  application occurred in this task.

Primary dependency: pin `sharp` explicitly at runtime (primary reports 0.35.6
installed; this worktree uses the shared node_modules junction). Server requires
`SUPABASE_SERVICE_ROLE_KEY`; no secret values were read or committed.

## Behavior and safety

- Optional photo; evaluation-only fictional image copy. Six active photos per owner,
  serialized by account row lock in service-role-only registration RPC; at most 24
  total rows including pending deletion receipts.
- Files <=5 MiB, actual JPEG/PNG/WebP magic and Sharp decoded-format match,
  25-million input-pixel limit, reject multiple pages, full JPEG re-encode with
  orientation applied, maximum 1600px per dimension, no retained EXIF/metadata.
  Browser-provided MIME, extension and filename do not authorize input.
- Random owner-folder JPEG paths, private Storage, service-role writes after actor
  authentication. Registration failure attempts compensating object deletion.
  Browser SQL cannot select media metadata/paths or call registration. Restrictive
  Storage policy denies anon/authenticated access even alongside a broad policy.
- `can_view_profile_media(p_owner_id uuid)` is a fixed-search-path definer boolean
  RPC, granted only to authenticated. Active evaluation owners can preview their own
  images; other access requires member roles, active same-cohort/status accounts,
  no bidirectional block/restriction, and either a current paid eligible
  recommendation with matching profile versions or active connection participation
  by both users. Moderators/admins do not gain broad photo access.
- GET returns authenticated JPEG stream, never signed/public URL, private/no-store,
  nosniff and Vary Cookie. Permission and revocation are rechecked after Storage I/O.
  Client uses `next/image unoptimized` against the authenticated endpoint, bypassing
  the Next image optimizer/cache.
- DELETE first marks `deleted_at` (revokes streaming), then removes Storage object,
  then deletes DB reference. Storage/DB cleanup failures retain the revoked row/path
  for explicit owner retry and return `cleanup_pending:true`, not completion.
  Own listing includes only IDs/timestamps/deletion-pending flags, never paths.
  A repeated missing-ID delete is an opaque idempotent success.

## Proposed shared DTO / SQL change — primary owns

Add `Recommendation.avatar_media_id: string | null`. In the existing authorized
`get_discovery()` projection, select the newest active media row for that candidate
(`deleted_at is null`, order `created_at desc,id`, limit 1). Do not expose candidate
account IDs or add any free media/candidate enumeration endpoint. Render the image
only with `/api/v1/media/${avatar_media_id}` and `unoptimized`; the binary endpoint
rechecks current authorization. Keep the abstract avatar when null. The existing
connection projection can use the same nullable media-ID pattern, if desired.
Primary must add public index exports if requiring cross-module barrel imports.

## Observed local evidence

- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run smoke:db`: passed, all existing migrations and this new migration in
  disposable PGlite **without** Storage schema.
- `npm run build`: passed; both media routes appear as dynamic routes.
- Temporary owned `scripts/.media-smoke.ts` (removed after execution):
  `npx tsx scripts/.media-smoke.ts` passed using all migrations and **mocked**
  `storage.buckets/objects`. Assertions: private bucket, broad-policy-resistant
  Storage denial, direct media-table and registration denial, own preview, free
  recommendation denial, paid current recommendation, expired/stale denial,
  active bilateral participants, unrelated viewer denial, reverse block,
  moderator/cohort/suspended/closed denial, six-photo cap.
- Same temporary probe called `validateContent()` from assessment engine:
  zero content-validation errors.
- Same probe used installed Sharp to re-encode an orientation/EXIF-bearing fixture:
  JPEG output <=1600px, EXIF absent; pixel-limit rejection observed.

## Limitations / honest failure semantics

No hosted Storage/Supabase, browser upload, live authenticated stream, network
failure injection, real multipart HTTP test, or remote media verification observed.
Local mocks do not establish provider configuration or deployment correctness.
Primary must perform end-to-end checks after applying the migration.

Storage and Postgres cannot be one atomic transaction. If both registration and
compensating cleanup fail, upload reports `CLEANUP_PENDING` (503); the object is
inaccessible through this API but operator reconciliation is required. There is no
new orphan-sweeper worker in this scoped implementation. An ambiguous registration
network failure may leave a reference to an already-compensated/missing object;
owner deletion remains safe. Revoked deletion tombstones support owner retries, not
automatic background retries. Already-delivered bytes cannot be recalled; the
post-I/O recheck narrows but cannot eliminate the final authorization/send race.

## Lesson request for primary shared docs

PowerShell native-command quoting stripped embedded quotes in a `tsx -e` content
probe, causing a transform error rather than a product failure. Fixed by calling
the validator from the temporary TypeScript probe; prefer script files for these
checks on Windows. Also retain revocation receipts on cross-system deletion
failure rather than falsely claiming rollback or completion.
