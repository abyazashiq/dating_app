# M08 private profile media — local implementation handoff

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
