# Shared contracts v1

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
