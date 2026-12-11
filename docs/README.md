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
| `FEATURE_COVERAGE.md` | Registry-to-question coverage; assessment owner |
| `DEPLOYMENT.md` | Actual setup and deployment evidence; deployment owner |
| `SUBMISSION.md` | Verified URLs and private evaluator handoff instructions |
| `PRODUCT_RATIONALE.md` | Business, safety, originality and scaling rationale |

Workflow: master → packet + contracts → code/migration → progress report →
primary integration → smoke evidence → checklist + deployment/submission updates.
When code changes, update its module README and progress report in the same commit;
request contract changes instead of silently changing another module's interface.

## Current status
Implementation is underway, not merely bootstrap. Identity, assessment/reflection,
matching, demo checkout/credits, connections, games, chat, trust/research and PWA
source are integrated. Module refinements and private media are being completed in
isolated worktrees. See `WORK_LOG.md` for restart recovery and actual gate evidence.

Disposable local PostgreSQL migrations and selected transactions have passed.
No hosted database provisioning, hosted seed, repository push or HTTPS deployment
has been observed. Authorized external access remains required.
