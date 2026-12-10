# M02 — Assessment and original content
Read master §§6–7,15–16, contracts. Own `src/modules/assessment/`,
`src/content/features/`, `src/content/questions/`, `app/(member)/assessment/`,
`app/api/v1/assessment/`, migration 0200 range and docs/FEATURE_COVERAGE.md.
Implement all 240 keys from exact master table with typed metadata; >=120 genuinely
distinct original questions in 8 packs and direct paths for every scored/gating key.
Versioned declarative content, allowlisted branch predicates, no executable eval,
no sensitive inferred effects. Persist response revisions/idempotency, branch
invalidation, resume/edit/skip, next-question selection. No count-only readiness.
Coordinate inference handoff: export featureDefinitions, chapters, questions through
`src/modules/assessment/index.ts` and content schemas/types. Define and report
actual exported types. Pure content imports must work without Next.js or DB.
Accessible cards, offline/save errors, next steps/recaps. Unknown is not zero.
Dependencies M00, M01 accounts FK may be deferred. Checklist A03–A07,A10.
Handoff docs/progress/M02.md with coverage validation commands, actual count/gaps.
