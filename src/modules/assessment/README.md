# Assessment · M02

## Initial assessment policy — owner amendment (2026-12-14)
Five distinct active answered prompts per macroarea A–H (40 total), not all
questions or five per dimension. Skips and restricted/consent-only prompts do not
count. `initial.ts` selects the next applicable initial question one area at a
time; immutable historical definitions remain unchanged. Presentation strips
repetitive privacy/non-label boilerplate without editing published definitions.
Progress shows all eight area quotas and the recap→membership→matches flow.
API/UI defer recap until all quotas; essential position review remains required.
Activated non-revoked members can add optional detail and refresh matches from
their latest profile. Account-lock SQL and service both enforce paid-depth scope;
free edits/removal and withdrawal remain available. `mutual-v8` invalidates earlier
authorization decisions. `INITIAL_ASSESSMENT.md` is the latest requirement scope.

## Historical navigation progress (superseded by initial policy above)
A sticky top bar tracks the 18 opening prompts on the recommended path, or
currently applicable prompts within a chapter. Saved answers and explicit skips
count once; inactive branches do not. It is not matching readiness or the full
question-bank completion percentage. Branch/permission changes may change chapter
length. Counts update only from confirmed snapshots, including reload/resume.
Loading and saving activity is separate from completion; failure stops activity
without inflating progress. Native ARIA progress values and reduced-motion styles
are included. `scripts/check-assessment-progress.ts` verifies pure counts; the
opt-in mounted assessment smoke checks failed/confirmed/reloaded progress.

## Latency and UI follow-up (2026-12-14)
Versioned questions are bundled, not fetched individually. Public dimension/
essential-feature lookups are cached for the deployment; graph activation is
resolved once per selector invocation, not once per candidate. The workspace
memoizes selection only until the confirmed story/edit/chapter changes.
No cross-request cache of private answers, states or consent is introduced.
The final incremental reader uses `read_own_assessment_snapshot()`: a single
SECURITY INVOKER SQL statement reads the owner account, session, all evidence and
states under one MVCC snapshot, preserving RLS without a private response cache.
This replaces eight original database reads (six in the first optimization)
with one read request. JSON aggregation includes evidence beyond the Data API's
500/1000-row page boundaries. A normal save still reads before/after its
transactional commit; saving is not deferred. Apply
`20261214035110_assessment_snapshot_read.sql` before deploying this reader.
In-flight UI submissions are guarded synchronously. Answer cards identify the
selected choice and show saving feedback; failures retain the same idempotent
command and never claim an unconfirmed answer saved.
`scripts/check-assessment-selection.ts` compares 36 synthetic selections against
local Git baseline `fe0ad24` and reports selector CPU only (requires Git history).
`SMOKE_AUTHENTICATED_UX=true SMOKE_ASSESSMENT_UX=true` adds intercepted save-error/
retry/advance browser checks to `scripts/smoke-auth-ux.ts`; real answers untouched.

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

## F04 dependency-aware recomputation

`saveAssessment` now compares before/after **resolved** response graphs. Only
changed active responses invoke `deriveResponseEvidence`; selected effects from
both answer versions identify every affected feature. Branch changes also compare
eligible correction-only nodes. `incrementalEvidence` merges retained persisted
evidence in authoritative response/effect order; it does not rebuild evidence
from lossy aggregate states. `withdrawTopic` purges raw responses and corrections,
including question IDs that differ from feature IDs, before merging.

`incremental-repository.ts` is an internal, server-only owner/RLS read seam for
persisted evidence. It paginates evidence and fences evidence/state reads with
assessment/profile revisions; a concurrent change returns a reload conflict.
Evidence never enters the API DTO. This separate file intentionally leaves
`repository.ts` available for the concurrent generated-types work. It can later
be folded into a single atomic owner-read RPC by primary; this implementation
adds read round trips, not a SQL/write-diff optimization.

`aggregateIncremental` (inference public seam) recomputes only affected keys and
returns the full replacement payload required by the unchanged transaction.
Every state carries the enclosing profile version; untouched content and
`updatedAt` are retained. `updatedAt` means last state-content change, including
evidence references, source, controls and private context—not last snapshot save.
Full `deriveEvidence` / `aggregateProfile` remain independent full-pass oracles;
the service supplies merged evidence to selection, avoiding a hidden full evidence
derivation in its post-save read.

Local checks:
`npx tsx src/modules/assessment/incremental.test.ts` (1,042 actual-content
transitions, all fields equal to full oracle; two of 240 feature keys aggregated
for one multi-feature edit) and
`npx tsx src/modules/assessment/incremental-db.test.ts` (13 disposable SQL commits,
persisted equality, idempotency, versions, branch reactivation, withdrawal and
owner-only evidence access). These do not establish hosted/provider acceptance.
