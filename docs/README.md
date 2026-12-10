# Documentation map

`../ReadMeSetupCodebase.md` is the sole product authority; it remains intact.
These files elaborate implementation, not replacement requirements:

| File | Purpose / update owner |
|---|---|
| `CONTRACTS.md` | Frozen DTO and module integration seams; primary |
| `SCHEMA.md` | Migration ordering and database invariants; primary |
| `modules/00-platform.md` through `12-seed-deploy-submit.md` | Executable work packets; primary |
| `progress/Mxx.md` | Actual files, commands, evidence, limitations, handoff; assigned agent |
| `DECISIONS.md` | Deviations and reasoning; primary |
| `LESSONS.md` | Mistakes, corrections, prevention; primary |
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
Bootstrap in progress. No database provisioned, migrations applied, seed executed,
or deployment observed yet. External credentials must be supplied securely.
