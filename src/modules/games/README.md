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
- Switch Perspectives: independently choose an approach then optionally describe the other perspective.
- Build a Life: creator and invitee separately opt into hypothetical future planning. Neither API nor REST returns scenes until both consent.
- Something New: independent curiosity selection followed by explicitly shared recommendation/experiment.

Joint same/different choices select a neutral WHY prompt and the next round's framing.
No matching assessment input is used: this base has no agreed pair-shareable personalization
export. All scenes are the generic safe fallback, never a hidden stance inference.

## Storage/security

Apply `20261211070000_games.sql` in normal order. PL/pgSQL defers access-helper lookup.
Apply `20261211120200_game_access.sql` **after** primary
`20261211120100_discovery_connections.sql`; it creates RLS policies referencing the late helper.
No table grants allow authenticated mutation. All transitions lock canonical accounts,
connection, game, then round; validate live connection access and expected session version.
First submissions deliberately do not change the public version. Both answers and the
reveal outbox event commit atomically; unique event key prevents duplicate reveal delivery.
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

Mutations require UUID `requestId`, positive integer session `version`. Creation instead
requires `mechanic`, `requestId`, optional `deeperConsent`. Common API wrapper handles
actor, origin, rate limiting, no-store and Result envelope. Browser fetches are no-store.
Visible-page polling runs every 8 seconds, backs off errors to 60 seconds, stops after
five failures or 120 visible polls; manual refresh remains available. No raw realtime
answer publication is configured.

## Validation

```powershell
npx tsx src/content/games/validate.ts
npm run typecheck
npx eslint src/modules/games src/content/games "app/api/v1/games" "app/api/v1/connections/[id]/activities" "app/(member)/connections/[id]/activities"
npm run build
# Junction-friendly alternate build without shared config edits:
npx next build --webpack
```

For isolated SQL/RLS checks install `@electric-sql/pglite` outside the repo and run:

```powershell
$env:PGLITE_PACKAGE='ABSOLUTE_PATH_TO_EXTERNAL_PACKAGE/dist/index.js'
node src/modules/games/smoke.mjs
```

This uses real embedded Postgres and actual game migrations plus the actual late
connection helper. Minimal external-domain prerequisite tables are test scaffolding,
not application fixtures. It does not prove remote Supabase grants/integration,
true multi-process lock contention, browser usability or deployment. See `docs/progress/M07.md`.
