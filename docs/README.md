# Documentation map

`../ReadMeSetupCodebase.md` is the sole product authority; it remains intact.
These files elaborate implementation, not replacement requirements:

| File | Purpose / update owner |
|---|---|
| `CONTRACTS.md` | Frozen DTO and module integration seams; primary |
| `SCHEMA.md` | Migration ordering and database invariants; primary |
| `modules/00-platform.md` through `12-seed-deploy-submit.md` | Executable work packets; primary |
| `progress/Mxx.md` | Agent handoff snapshots and primary integration notes; see current verification for resolved blockers |
| `VERIFICATION.md` | Consolidated observed local gates and explicit unverified external checks; primary |
| `DECISIONS.md` | Deviations and reasoning; primary |
| `LESSONS.md` | Mistakes, corrections, prevention; primary |
| `WORK_LOG.md` | Recovery checkpoint, verified gates and next integration tasks; primary |
| `FEATURE_CHECKLIST.md` | Master section 20 with evidence, never assumed passes; primary |
| `REMAINING_WORK.md` | Current W01–W22 completion queue, dependencies and acceptance gates; primary |
| `COMPLETION_AUDIT.md` | 2026-12-12 master/source audit: actual gaps versus verification/release work |
| `FIX_EXECUTION.md` | Owner-requested before/after requirements, acceptance and evidence for audited fixes |
| `LIVE_FLOW_CHECKS.md` | Actual three-flow HTTPS lifecycle/moderation/retry observations and safe disposable-run boundaries |
| `AUTH_UX_IMPROVEMENTS.md` | Account-entry/date/password/field-label and quiet checkout polish requirements, results and unchanged-registration boundaries |
| `PUBLIC_SIGNUP.md` | Subsequent owner-approved public registration, no invitation, verified-email guards and rollout evidence |
| `INITIAL_ASSESSMENT.md` | Owner-approved eight-area × five-answer assessment, deferred recap and paid optional refinement |
| `FEATURE_COVERAGE.md` | Registry-to-question coverage; assessment owner |
| `DEPLOYMENT.md` | Actual setup and deployment evidence; deployment owner |
| `HOSTED_SETUP.md` | Observed hosted migration/access checks and secure owner prerequisites |
| `SUBMISSION.md` | Verified URLs and private evaluator handoff instructions |
| `PRODUCT_RATIONALE.md` | Business, safety, originality and scaling rationale |

Workflow: master → packet + contracts → code/migration → progress report →
primary integration → smoke evidence → checklist + deployment/submission updates.
When code changes, update its module README and progress report in the same commit;
request contract changes instead of silently changing another module's interface.

## Current status
Integrated local source includes private media and the module refinements recorded
in `VERIFICATION.md`. The current follow-up queue is `REMAINING_WORK.md`; isolated
tracks are addressing typed assessment, consent/rights and pending-interest/chat
gaps. Historical module reports are not the current global blocker list.

Disposable local PostgreSQL migrations and selected transactions have passed.
Hosted database provisioning, completed Auth seed, actual repository push and
HTTPS deployment are observed. Live URL:
https://common-ground-evaluation.vercel.app. Independent A/B discovery and public
PWA/offline checks pass. Disposable HTTPS declaration save/races, private Storage
and Auth/Storage erasure also pass. Full connection/game/chat/checkout lifecycle,
human review, email delivery and manual install remain separate acceptance gates.
See `FIX_EXECUTION.md` and `VERIFICATION.md`, not historical handoff blockers.
