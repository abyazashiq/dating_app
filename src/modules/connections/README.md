# Connections
Server interface: requireParticipant(id, active=true), listConnections,
getConnection, expressInterest(recommendationId, action), qualifyConnection,
closeConnection, setDiscovery, recordOutcome, reconcileCredits.

Canonical UUID pair and two sorted account locks prevent duplicate pair/capacity/
credit races. Qualification is independent and private; only both confirmations
consume reservations. Decline has no pressure or chat gate. Close and block deny
sends immediately and release unconsumed credits. Expiry reconciliation is explicit
POST, not a side effect of GET. Credit state lives in membership lots, not UI.

## Outgoing interests (W08)

`listOutgoingInterests()` / `GET /api/v1/connections/interests` returns at most
100 recent own pending/withdrawn/expired records. Pending rows are projected as
`stale` or `expired` on read when appropriate, without changing business state.
DTO: `id, recommendationId, displayName, createdAt, expiresAt, status`. Names
appear only while the underlying recommendation remains currently eligible.
No candidate/account IDs or private reasons are returned.

Incoming interests are deliberately invisible: no incoming endpoint, raw table
SELECT grant or target-side RLS policy. Both actors choose independently through
their own valid recommendations. A pending interest is not acceptance.

`withdrawInterest(id, recommendationId)` /
`POST /api/v1/connections/interests/{id}/withdraw` takes
`{ recommendationId: UUID | null }`. SQL locks both accounts in canonical order
before recommendation/interest rows, matching acceptance's lock hierarchy. A
pending withdrawal invalidates its old recommendation; an acceptance that won
first is returned as `accepted`, never reversed. Repeat withdrawals are no-ops.
The recommendation guard prevents delayed retries withdrawing a newer interest
that reused the same pair row. Withdrawal does not reserve/release/consume credits.

The connections screen has a separate outgoing section, manual refresh and
visible-page polling. Shared-space sessions are keyed by connection ID and use
the public `@/src/modules/chat/ui` barrel, not chat internals.

Local SQL regression command:
`npx tsx src/modules/connections/interest-chat.test.ts`.
This replays every migration into two independent empty PGlite databases and
tests serialized race orderings, not live multi-session contention.
