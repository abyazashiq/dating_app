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
| Lifecycle | All six mechanics; hidden answers through REST, reveal/WHY; three-round mind completion, arrangement/perspective behaviors | Passed after deployed adapter fix |
| Lifecycle | Persisted reciprocal chat, duplicate-send idempotency, browser reload, exactly-once qualification credits | Passed; each member has reserved 0 / consumed 1 before cleanup |
| Moderation | Report, denied member action, actual moderator audit, synchronous suspended/closed access; suspended own export | Passed |
| Retry | Controlled interrupted pending deletion, no fabricated provider outage/receipts; worker barrier; member/moderator denial; actual HTTPS admin recovery and Auth absence | Passed, including audit and idempotent completed-job repeat |
| Cleanup | Application reauthenticated deletion only of the new disposable fixtures | Passed; all five new Auth identities erased, journals retained |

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
Source `5e75452` deployed successfully as `5yhZ1iMThtZqqnHMSHSPw5YJcAUJ`,
then live checks resumed from the same paid/reserved state without resets.
All six independent-answer/reveal/WHY checks passed. The mind activity completed
three rounds; the other five exercised a round/reveal and optional behavior before
close. This is not a claim that all 24 scenes or every game action was played live.

A later uncategorized check stop occurred during the sixth mechanic. Read-only
inspection showed an active game with a genuinely revealed first round; no raw
answers were printed. Resuming the same state passed the sixth game, chat and
qualification. Added stage/error-kind diagnostics; no second application defect
or provider-outage cause was asserted without evidence.

After actual audit/restriction/retry checks, all remaining new pair/staff accounts
were erased through reauthenticated application deletion. The retry subject had
already been erased by actual admin recovery. Private journal retained; no fixture
recreation/regrant. A final independent original A/B HTTPS smoke again passed
login, supply, reciprocal discovery, zero connections/reserved/consumed credits,
cross-user profile REST denial, free discovery denial and honest no supply.

## Remaining boundaries

Requested three representative flows pass; human review excluded by owner.
Actual provider outages/unknown-write reconciliation/backoff, every state/action/
scene combination, long-history hosted chat catch-up, invite/email-delivery
journey, manual install and provenance/history/advisor follow-up are not implied
complete. Existing local suites provide separate coverage where stated.

Final source checks passed: lint, standalone typecheck, content/docs validation,
host-limit and whitespace checks. The runtime fix also passed production build
followed by sequential typecheck before deployment, game regression/parity suite,
communication (two full replays), 76 trust integration and 46 rights assertions.
Post-deploy public HTTPS browser checks passed again at 320/390/1440 widths.
