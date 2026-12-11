# Assessment · M02

Original authored question text lives in eight `src/content/questions/` packs.
The registry derives exact canonical keys and explicit controlled options from
those authored items; no runtime LLM, random question filler or proxy inference.
Registry metadata v2 groups the exact 240 IDs into A–H eight macrodomains and
exports readable `macroDomains`. Selected low-sensitivity practical preferences
are ordinary; family/money/intimacy/belief/access data retain stricter treatment.
Original 243 v1 definitions remain immutable. Nineteen v2 direct questions add
real multi-select, bounded numeric ranges, ISO date windows/durations, five-step
spectra and allowlisted reunion agreements. A leisure ranking moment stores
ordered option IDs, with accessible tap-order/up-down controls. Current bank: 244
IDs / 263 immutable versions. The opening uses 18 moments; its actual duration
has not been measured.

`getQuestion(id,version)` resolves historical answers. `questionById` and
`questions` describe current questions; `legacyQuestions`/`legacyQuestionById`
pin old fixture adapters. Register `allQuestionVersions` and `allFeatureVersions`
when committing mixed-version histories. Nineteen feature definitions become v3;
unchanged definitions stay v2. No schema migration is needed: existing JSONB
responses, evidence and corrections carry the typed data.

Typed answer union: `{type:"set"|"ranking",optionIds:string[]}` or
`{type:"range"|"timeline"|"spectrum"|"conditional",value:...}` (distinct union
members). Typed responses have `optionId:null`; historical responses retain
`optionId`. Server validation rejects duplicates, mismatched formats, reversed
or invalid dates/ranges, out-of-bounds numbers and arbitrary conditions.
`validateFeatureValue`, `validateAcceptance`, `answerValue`,
`formatFeatureValue`, `getFeatureDefinition`, and shape types are public.

Selector `gap-conflict-topic-v2` prioritizes uncovered essentials, explicit
conflict clarification and the core path, then normalized gap/relevance/coverage
per effort. Two consecutive prompts exhaust a dimension/restricted-topic budget
while alternatives exist. Explicit clarification saves a correction, not a
silently averaged answer. Every four saved moments shows neutral microcopy;
2–3 evidence-backed recap statements have independent confirmation/correction.

Public pure seam: `index.ts` exports content, types and graph functions.
Public client seam: `ui.ts` exports `TypedAnswerControl`.
Public server seam: `server.ts` exports `getAssessment`, `saveAssessment` and
`assessmentCommandSchema`. Routes must pass the authenticated actor ID, never a
body-supplied user ID. All browser reads/writes use protected no-store APIs.

`repository.ts` reads cookie/RLS owner state; saving requires the private
`SUPABASE_SECRET_KEY` (`sb_secret_…`) and executes `commit_assessment` (service_role only).
Completed identity onboarding and adult DOB are required; save rechecks under lock.
The SQL locks the account, deduplicates request hashes, checks session revision,
appends response history, updates active evidence/states, increments account
profile_version and inserts an invalidation event in one transaction. Definitions
are immutable within a version. The current session holds latest response
revisions, correction overrides and explicit assessment-topic permissions.

Apply identity migration first, then `20261211020000_assessment.sql` and
`20261211030000_inference.sql`. These migrations passed disposable PGlite tests,
including primary's unchanged full migration smoke. No hosted credentials used.
Run `npx tsx src/modules/assessment/smoke-db.ts` for actual local 0200/0300
transaction/RLS checks, in addition to the pure validator.

Validation: `npx tsx src/modules/assessment/validate.ts`.
See `docs/progress/M02.md`, `M03.md` and `docs/FEATURE_COVERAGE.md` for actual evidence
and limitations. Do not treat approximate city scope or categorical timeline bands
as exact geographic or interval facts.

Primary integration adds three geographic set controls with ISO/curated codes and
readable option labels (`value` separate from display label). Seed remains pinned
to legacy definitions and registers every published version; matching honors
`valueDefinitionVersion`. `smoke:typed-matching` exercises the actual typed reunion/
schedule pipeline, not hand-inserted scores.

Rights-only topic withdrawal uses migration 121900 and `/privacy-rights`, not a
relaxed suspended `commit_assessment`. Content validation rejects cross-purpose
permission mappings/dependencies; future pack graphs require withdrawal review.
