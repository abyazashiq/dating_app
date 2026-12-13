# Three requested live-flow checks — 2026-12-13

Scope: actual HTTPS demo payment/connection/game/chat lifecycle, moderation and
deletion retry recovery. Human review excluded by owner. Requirements were
recorded first in `FIX_EXECUTION.md`.

## Safety and execution

Owner-side scripts, never imported into application runtime:
- `scripts/hosted-flow-fixtures.ts`: new exclusive ignored
  `private/lifecycle-smoke.credentials.json`; randomized invite-gated fictional
  pair, moderator, admin and retry subject. Staff assignment only to new IDs.
  Pair uses actual authored graph/evidence/commit RPCs, no injected score or
  membership. Interrupted preparation validates provenance and preserves edits.
- `scripts/smoke-hosted-flows.ts`: sequential groups `lifecycle`, `moderation`,
  `retry`, `cleanup`; safe phase checkpoints in the same journal.
  **Never run groups concurrently**: they share checkpoints and lifecycle state.
  Fixture roles and known exact destination are validated before use.

Both require private process env, exact
`SMOKE_BASE_URL=https://common-ground-evaluation.vercel.app` and explicit
`SMOKE_FLOW_CONFIRM=new-fictional-lifecycle-only`. Select group with
`SMOKE_FLOW_GROUP`. Existing erased fixtures are not recreated. Do not remove the
journal to rerun or automatically replenish consumed entitlements.
No passwords, answers, message bodies or provider tokens are printed.
Original evaluator A/B are not test targets.

## Check matrix

| Group | Required observation | Current result |
|---|---|---|
| Preparation | New Auth identities and actual-content pair readiness, no entitlement injection | Passed |
| Lifecycle | Actual sufficient supply, demo checkout/repeated concurrent payment, one membership/grant | Passed for both disposable members |
| Lifecycle | Independent reciprocal discovery/concurrent interest, one connection/two reservations | Passed |
| Lifecycle | All six mechanics; hidden answers through REST, reveal/WHY; three-round mind completion, arrangement/perspective behaviors | Pending |
| Lifecycle | Persisted reciprocal chat, duplicate-send idempotency, browser reload, exactly-once qualification credits | Pending |
| Moderation | Report, denied member action, actual moderator audit, synchronous suspended/closed access; suspended own export | Pending |
| Retry | Controlled interrupted pending deletion, no fabricated provider outage/receipts; worker barrier; member/moderator denial; actual HTTPS admin recovery and Auth absence | Passed, including audit and idempotent completed-job repeat |
| Cleanup | Application reauthenticated deletion only of the new disposable fixtures | Pending |

The retry scenario deliberately stops after beginning a deletion and before
cleanup, with an upload intent that never issued a Storage write. Only that
worker may acknowledge no-more-writes. This tests interrupted-job recovery, not
a real shared-provider outage, unknown in-flight upload reconciliation, or
time-based retry backoff. Do not backdate timestamps or weaken the barrier.

Local trust integration (76 assertions), rights (46) and games checks passed
again during this pass; they remain distinct from these hosted observations.

First actual game create stopped with HTTP500. Root cause was the game HTTP
adapter reading the original body after bounded transport reconstruction.
Fix and actual-adapter regression are implemented; local build, sequential
typecheck, lint, content/docs/host-limit and game gates passed.
Deployment/recheck pending.
Payments/credits/connections are preserved at their observed checkpoints.
