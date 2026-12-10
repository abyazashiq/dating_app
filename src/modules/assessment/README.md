# Assessment · M02

Original authored question text lives in eight `src/content/questions/` packs.
The registry derives exact canonical keys and explicit controlled options from
those authored items; no runtime LLM, random question filler or proxy inference.
All definitions are version 1 and persisted immutably on the first successful save.

Public pure seam: `index.ts` exports content, types and graph functions.
Public server seam: `server.ts` exports `getAssessment`, `saveAssessment` and
`assessmentCommandSchema`. Routes must pass the authenticated actor ID, never a
body-supplied user ID. All browser reads/writes use protected no-store APIs.

`repository.ts` reads cookie/RLS owner state; saving requires the private
`SUPABASE_SERVICE_ROLE_KEY` and executes `commit_assessment` (service_role only).
Completed identity onboarding and adult DOB are required; save rechecks under lock.
The SQL locks the account, deduplicates request hashes, checks session revision,
appends response history, updates active evidence/states, increments account
profile_version and inserts an invalidation event in one transaction. Definitions
are immutable within a version. The current session holds latest response
revisions, correction overrides and explicit assessment-topic permissions.

Apply identity migration first, then `20261211020000_assessment.sql` and
`20261211030000_inference.sql`. These files have not been applied in this worktree.
No database credentials or local PostgreSQL tooling were available.

Validation: `npx tsx src/modules/assessment/validate.ts`.
See `docs/progress/M02.md`, `M03.md` and `docs/FEATURE_COVERAGE.md` for actual evidence
and limitations. Do not treat approximate city scope or categorical timeline bands
as exact geographic or interval facts.
