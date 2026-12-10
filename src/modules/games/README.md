# M07 pair activities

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

Joint same/different choices select a neutral WHY prompt and the next round's framing.
Public-topic personalization is optional and independently permitted by both people for
each activity. The internal allowlisted adapter reads only exact public `city_id` and
`intention` matches, after checking both permissions. A shared city prioritizes locally
oriented scenes; a shared public long-term/marriage intention prioritizes everyday routines.
Neither mapping infers motivation or commits someone to a future plan. It returns topic
IDs only, not raw profiles. Bios, preferences, scores, feature_states, private assessment
values and sensitive consents never enter selection, prompt composition or seed.

Without both permissions (or matching supported fields), selection uses a generic pair UUID
seed plus prior template exposures. Rounds are generated only when both join, then frozen.
Build a Life still requires separate independent hypothetical-future consent on both sides;
public-topic consent never substitutes for that permission. The UI labels the source.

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
npm run typecheck
npx eslint src/modules/games src/content/games "app/api/v1/games" "app/api/v1/connections/[id]/activities" "app/(member)/connections/[id]/activities"
npm run build
# Junction-friendly alternate build without shared config edits:
npx next build --webpack
```

For isolated SQL/RLS checks use the primary's installed PGlite dependency:

```powershell
node src/modules/games/smoke.mjs
```

An external installation is also supported without editing package configuration:

```powershell
$env:PGLITE_PACKAGE='ABSOLUTE_PATH_TO_EXTERNAL_PACKAGE/dist/index.js'
node src/modules/games/smoke.mjs
```

This uses real embedded Postgres and actual game migrations plus the actual late
connection helper. Minimal external-domain prerequisite tables are test scaffolding,
not application fixtures. It does not prove remote Supabase grants/integration,
true multi-process lock contention, browser usability or deployment. See `docs/progress/M07.md`.
