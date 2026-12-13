# M07 pair activities

2026-12-13 live check found a transport integration defect: mutation handlers
read the original Request after shared bounded-body processing consumed it,
causing HTTP500 before any game RPC. The adapter now uses the guarded callback
request. `api.test.ts` evaluates the actual adapter with an already-drained
original request and checks create/actions/rounds/list/get; included in
`npm run smoke:games`. Hosted recheck status is in `docs/LIVE_FLOW_CHECKS.md`.

Primary integration runs pure relation and delayed-response tests through
`npm run smoke:games`, followed by the SQL suite. All public game/list/discoveries
components use keyed sessions so route changes cannot retain another game's
drafts/history. Integrated production build and 30-migration checks pass; no
authenticated mounted-browser or hosted contention pass is implied.

Real cookie-authenticated Postgres RPCs; no localStorage authority, fixture data, runtime LLM, points, or automatic profile changes.

## Primary integration

Client components have a separate public entry point to avoid importing server-only services:

```tsx
import { GameList, GameView, GameDiscoveries } from "@/src/modules/games/ui";
<GameList connectionId={connectionId} />
<GameView gameId={gameId} />
<GameDiscoveries connectionId={connectionId} />
```

`GameList` lists persisted invitations and all six mechanics. Activity links target
`/connections/[id]/activities/[gameId]`. `GameView` includes that activity's revealed history;
`GameDiscoveries` shows revealed/shared history across the latest 20 activities.
The primary owns connection tabs and their links. This module does not change that page.
There is also a standalone `/connections/[id]/activities` page.

Server entry `@/src/modules/games`: `listGames(connectionId)`,
`createGame(connectionId, input)`, `getGame(gameId)`,
`actOnGame(gameId, action, input, roundId?)`; exported `GameSnapshot`,
`GameSummary`, `GameRound`. Framework API adapter entry is `@/src/modules/games/api`.

## Content and mechanics

24 authored SQL template snapshots, four per mechanic; four choices per scene.
Every activity selects three rounds. Templates have version, stage, topic/feature refs,
relation kind, sensitivity, permission requirement, estimate, options, follow-ups and
next-round rules. Deterministic connection hash breaks least-exposure ties across both
participants' prior connections. Adventure intentionally starts with the ₹15,000 weekend,
then weather change; its third scene uses history/tie-break selection.

- Read My Mind: independent pick plus optional independently hidden prediction.
- Our Little Adventure: independent plans; revealed proposal and explicit partner agreement, or preserve separate picks.
- The Story Behind It: memory doorway then optional explicitly shared story.
- Switch Perspectives: independently choose an approach, consider the other's perspective,
  then optionally select/share a revised approach and explain it.
- Build a Life: creator and invitee separately opt into hypothetical future planning. Neither API nor REST returns scenes until both consent.
- Something New: independent curiosity selection followed by explicitly shared recommendation/experiment.

Joint same/different gameplay choices select a neutral WHY prompt and next-round framing.
W09 replaces the old city/intention adapter with three reviewed ordinary feature rules.
Both participants must independently grant `publicTopicsConsent` for this activity
(the existing wire name is retained). Each position must also be explicitly confirmed/
corrected, `visibility: shareable`, nonconflicting and not suppressed. The adapter reads
only `feature_states`, never raw responses, notes, evidence or private acceptance rules.

| Allowlisted position | Bounded relation / neutral topic |
|---|---|
| `life.leisure.interest_set` | Overlapping reviewed leisure sets: common ground; disjoint nonempty reviewed sets: complementary interests / creative exchange |
| `life.routine.planning_style` | Equal: common ground; only “Plan in advance” vs “Have one anchor and leave room”: manageable difference / fictional flexible planning |
| `practical.time.meeting_availability` | Overlapping reviewed meeting-window sets: practical / shared time; variable or disjoint windows: unknown |

“Manageable difference” is only a candidate fictional planning experiment, **not**
inferred acceptance, flexibility, compatibility, motivation or advice to compromise.
All other differences are unknown. Leisure and meeting availability accept nonempty
`string[]` sets containing only their existing reviewed labels (at most four/three,
respectively). Empty, duplicate, nested, mixed-type and unknown-label arrays fail closed
in full; no partial filtering, arbitrary text, object wrapper or option-index decoding.
Array order has no meaning. Legacy categorical strings interoperate as singleton sets.
Planning style remains a single reviewed label; arrays are not accepted for it.
These vocabularies were checked read-only against the proposed typed assessment track.
Other unsupported/new typed value shapes fail closed to generic scenes. No registry-wide
dynamic feature discovery: extending this list requires another explicit safety review.
The pure public interface is `safePairRelations` / `PairRelation` from
`@/src/modules/games` (server barrel), or `@/src/modules/games/relations` for pure tests.
It returns only allowlisted rule/topic/kind IDs, never positions or evidence.
SQL is authoritative; the same rules are exhaustively parity-tested.
Private/personal/restricted positions, bios, city, intention, scores, acceptable-partner
rules, importance, flexibility and motivation never enter selection or seed.

Without both permissions (or comparable explicitly shared positions), selection uses a
generic pair UUID seed plus prior template exposures, invariant under private changes.
Rounds are generated only when both join, then frozen; bundle version is now 2.
Build a Life still requires separate independent hypothetical-future consent on both sides;
topic consent never substitutes for that permission. The UI labels the source.

### Live sharing withdrawal

Apply **additive** `20261211121200_pair_relations.sql` after the integrated migrations.
It stores only authorizing relation IDs in RLS-locked `game_relation_authorizations`,
not raw positions. Every snapshot and direct-table read rechecks that the authorizing
edges still exist under current bilateral permissions. Losing any edge suppresses
**all** old rounds, branches, answers and reflections, including revealed history,
and projects a generic closed session. It never sends an unsafe snapshot merely marked
closed. Direct REST SELECT is also denied by restrictive policies on every game table
that could expose those clues. Legacy city/intention-personalized bundles lack safe
provenance and are likewise suppressed. Generic bundles remain independent of sharing.
Unsafe action attempts can only close/suppress, never submit/reveal/advance; they retain
account → connection → game locking, version/key validation and fixed rate limits.
Position withdrawal does not mutate assessment, connections or credits.

### Graph cleanup and export

`game_relation_authorizations.session_id` references `game_sessions(id) ON DELETE
CASCADE`. The existing privacy purge deletes all subject/pair game sessions, so their
authorization rows follow automatically; an isolated SQL test verifies this session
cascade. No new purge function is needed. Provenance contains only allowlisted
rule/topic/kind IDs, not selected labels, array members, evidence or private notes.
It is internal graph metadata, not a new private-response export scope; the existing
privacy export is unchanged and no new data-export endpoint is required.

The activity UI also offers **Withdraw topic permission and end activity**; this
independent, versioned/idempotent action revokes the caller's per-game opt-in, closes
the activity and suppresses personalized snapshots for both participants. Ending via
the ordinary close button stops gameplay without revoking previously shared choices.
Already delivered content cannot be recalled from another person's memory/browser.
Server reauthorization applies immediately on subsequent reads; polling/manual refresh
updates open views. A read whose database snapshot predates withdrawal is not recalled.

### Client authorization-order fence

`get_game` and `list_games` now include `authorization_revision` with three monotone
axes: `profile_low`, `profile_high` (canonical pair account profile versions), and
`permission` (the game's session version, incremented on join/permission withdrawal).
These are revision counters only, not assessment values. Gameplay `state_version`
alone cannot detect assessment sharing changes; it can remain equal across withdrawal.

The activity, invitation list and Discoveries clients use the same browser-safe
`client-snapshot.ts` fence. No response may regress any authorization axis or gameplay
version. Request generations reject superseded equal-revision responses; cleanup
invalidates requests, polling awaits each fetch, and polling cannot supersede an
in-flight mutation/recovery. Importantly, strictly newer authorization knowledge wins
even from an older-issued request: request issuance order need not match database
snapshot order. A late prerevocation response therefore cannot restore a sanitized
snapshot, even when both have the same gameplay version. List/history reconciliation
applies the fence per game and keeps authorization high-water marks even when a game
leaves the rendered list or an initial request is superseded, so those cases cannot
reintroduce stale revealed-history payloads.
Delayed-response tests cover both issuance/snapshot orderings, and SQL smoke feeds
real before/after-withdrawal projections through this same client fence.

### Primary migration integration

`20261211121200_pair_relations.sql` is restored exactly to initial `5140f3c`.
Apply new **forward migration** `20261211121800_pair_authorization.sql` after it:
this creates only the position-normalization and authorization-vector helpers and
uses `CREATE OR REPLACE` for `internal_game_pair_relations`, `get_game`, and
`list_games`. It does not re-clone RPC implementations, recreate tables/policies or
repeat template updates. The smoke verifies the original internal clone definitions
remain unchanged across this upgrade. This order works for both a fresh database
and an already-applied initial 121200. Apply 121800 before deploying the new client.

## Storage/security

Apply `20261211070000_games.sql` in normal order. PL/pgSQL defers access-helper lookup.
Apply `20261211120200_game_access.sql` **after** primary
`20261211120100_discovery_connections.sql`; it creates RLS policies referencing the late helper.
No table grants allow authenticated mutation. All transitions lock canonical accounts,
connection, game, then round; validate live connection access and expected session version.
First submissions deliberately do not change the public version. Both answers and the
reveal outbox event commit atomically; unique event key prevents duplicate reveal delivery.
Both exposed mutation RPCs enforce fixed internal per-actor/minute limits:
`create_game` = 12 (`games:create`), `game_action` = 60 (`games:mutate`), including direct
authenticated calls and replays. Limits/scopes are not caller-controlled. The API maps
database rate-limit errors to 429; route-level rate limits remain an additional layer.
Requests dedupe per game/user/key and reject a changed payload. Submitted picks cannot
be edited. Either person can skip; partner choices stay hidden forever on that round.
Both must separately continue before advancing. Pause is per participant; both must
resume. Decline/end does not change the connection or its credits.

API prefix `/api/v1`:
- GET/POST `/connections/{id}/activities`
- GET `/games/{id}`
- POST `/games/{id}/join` (`decision: join|decline`, `deeperConsent` for future planning)
- POST `/games/{id}/rounds/{roundId}/answer` (`choice`, optional `prediction`)
- POST `/games/{id}/rounds/{roundId}/skip`
- POST `/games/{id}/{advance|pause|resume|close}`
- POST `/games/{id}/reflect` (`kind`, `body`; explicit sharing only)
- POST `/games/{id}/arrange` (`body`) and `/agree` (adventure only)
- POST `/games/{id}/perspective` (`choice`; post-reveal Switch Perspectives only)
- POST `/games/{id}/withdraw_personalization` (revokes own opt-in and ends activity)

Mutations require UUID `requestId`, positive integer session `version`. Creation instead
requires `mechanic`, `requestId`, optional `deeperConsent` and `publicTopicsConsent`.
Join also accepts optional `publicTopicsConsent` independently of the creator.
Common API wrapper handles
actor, origin, rate limiting, no-store and Result envelope. Browser fetches are no-store.
Visible-page polling runs every 8 seconds, backs off errors to 60 seconds, stops after
five failures or 120 visible polls; manual refresh remains available. No raw realtime
answer publication is configured.

Late internal notification helper inserts real `notifications` rows for invites, reveals,
and explicit shared game updates. The category is generic `game`, `entity_id` is the opaque
connection UUID, and event keys are deterministic/unique. There is no answer, prompt,
reflection or topic payload. First private submissions produce no notification. Each
recipient's `trust_settings.notifications_enabled` is checked (missing row defaults on).
Existing notification UI already routes connection IDs through the authorized shared space.

## Validation

```powershell
npx tsx src/content/games/validate.ts
npx tsx src/modules/games/relations.test.ts
npx tsx src/modules/games/client-snapshot.test.ts
npm run typecheck
npx eslint src/modules/games src/content/games "app/api/v1/games" "app/api/v1/connections/[id]/activities" "app/(member)/connections/[id]/activities"
npm run build
# Junction-friendly alternate build without shared config edits:
npx next build --webpack
```

For isolated SQL/RLS checks use the primary's installed PGlite dependency:

```powershell
node src/modules/games/smoke.mjs
npm run smoke:db
```

An external installation is also supported without editing package configuration:

```powershell
$env:PGLITE_PACKAGE='ABSOLUTE_PATH_TO_EXTERNAL_PACKAGE/dist/index.js'
node src/modules/games/smoke.mjs
```

Node 24 may print a harmless module-type warning when smoke imports the pure TS
adapter; no package/config change is required.
This uses real embedded Postgres and actual game migrations (including W09) plus the actual late
connection helper. Minimal external-domain prerequisite tables are test scaffolding,
not application fixtures. It does not prove remote Supabase grants/integration,
true multi-process lock contention, browser usability or deployment. See `docs/progress/M07.md`.
