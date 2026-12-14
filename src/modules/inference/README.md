# Inference and reflection · M03

Follow-up: coverage now returns exactly eight A–H macrodomains with readable
labels. Topic/subtopic sentences replace generic choice wording; essentials appear
first with one-click confirmation, linked correction/restoration and independent
importance/acceptance/flexibility buttons. Three explicitly paired hypothetical
moments add direct ordinary evidence at half-weight without hidden attribute
inference. Actual SQL transaction/RLS behavior has passed disposable PGlite checks;
hosted Supabase remains unverified. Typed sets, numeric ranges, ISO date windows,
duration windows, normalized meaningful spectra and controlled conditions now
preserve structured values end to end. Ranking response order remains explicit
context, never an inferred importance or partner-acceptance score.

Pure public seam: `index.ts` exports `aggregateFeature`, `aggregateProfile`,
`buildReflections`, `profileCoverage`, `assessmentReadiness`,
`staleTimelineReviews(states,today)`, `ReflectionCard`.
Server seam: `server.ts` exports `getReflection`, `correctFeature`.
Only assessment's public seams are imported.

Unknown remains null; sparse profiles omit untouched features. Per-attribute
corrections/confirmations outrank direct evidence, which outranks inferred evidence.
Repeated question groups count once; numeric ordinal observations use weighted
means; categorical/structured values use a 0.65 winning-weight threshold.
Contradictory contexts remain a conflict, not an averaged assertion. Structured
values are preserved, never converted to arbitrary category-index distances.
`FeatureState.valueDefinitionVersion` identifies the definition that validates the
value; absent historical markers mean legacy metadata v2. Existing `version`
continues to identify profile recomputation, not content schema. Legacy category
strings remain valid with v2; they are not normalized from option indices.
Sets compare unordered membership; structured ranges/windows are not averaged.
Numeric averaging applies only to meaningful ordinary ordinals. Non-value
attributes reject inferred evidence. Removing acceptance clears a hard boundary.

Private reflections include own evidence references and neutral direct-choice
templates, no personality diagnosis. Notes are stored privately but not parsed,
scored, or included in reflection sentences. Suppression wins over later answers.
Each attribute has its own explicit editor; flexibility is not partner acceptance.
Shareability applies only to the selected position; no public reflection feed is
provided. Consumers must whitelist permitted shared positions and never serialize
owner state wholesale.

Reflection renders typed values and original version-specific evidence. Separate
acceptance controls support set, numeric range, explicit any, and closed date
overlap windows; unknown stays unknown until deliberately saved. The allowlisted
conditional acceptance rules are `set_overlap {values}`, `range_overlap {min,max}`,
`timeline_overlap {earliest,latest}`. Actual reunion conditions separately allow
`firm_reunion_date {date}`, `target_reunion_window {earliest?,latest?,durationMonths?,certainty?}`,
`regular_review {everyMonths}`, `no_reunion_requirement {}`.

Expired latest dates and reached review dates show private review reminders.
Edit, reconfirm, remove and reset-to-private are explicit actions; no date or
confirmed position changes automatically. Reconfirming does not extend an expired
window. The page links to primary-owned `/profile/preview`; this module does not
implement or claim public publishing.

Database shape: `feature_states(user_id uuid, feature_id text, state jsonb)`.
Owner-only SELECT; no authenticated INSERT/UPDATE/DELETE or commit-RPC execution.
`accounts.profile_version` increments transactionally. `assessment_events` records
invalidation for primary integration; downstream jobs still need wiring.

Assessment readiness requires confirmed settled relationship goal, structure and
children plan, and >=2 known applicable scored/gating features in >=5 domains.
Identity onboarding, explicit intention and mutual city/age/gender preferences are
additional mandatory eligibility checks, not replaced by this helper. Optional
restricted fields are excluded without permission and cannot alone block readiness.

## F04 incremental state aggregation

Public pure `aggregateIncremental(evidence, corrections, previousStates,
affectedFeatureIds, version, now)` groups the complete merged inputs once and
calls `aggregateFeature` only for affected keys. Untouched state content is reused;
keys with no active evidence or applicable override disappear from the sparse map.
The returned full array remains compatible with transactional SQL replacement.
Selection and the returned owner view consume merged evidence without silently
running full evidence derivation after save.

`version` is always the enclosing monotonically increasing profile revision
(including reused states, as SQL already enforces). `updatedAt` is last
state-content change, including evidence IDs, controls and private context.
`retainStateTimestamp` compares content without metadata, with JSONB-safe object
key ordering. Full oracle `aggregateProfile` accepts optional fifth argument
`previousStates` to apply the same timestamp contract while still fully deriving
every state independently of the incremental dependency set.

Actual-content equivalence/spies and unchanged-transaction persistence checks are
in assessment's `incremental.test.ts` and `incremental-db.test.ts`. See M02/M03
progress for observed gates and read-seam/hosted limitations.

## Initial assessment amendment — 2026-12-14
Recap presentation/transport is deferred until five active answered questions in
each of eight macroareas. `assessmentReadiness` now receives the actual assessment
snapshot as its third argument; inferred feature counts cannot replace recorded
question counts. Existing explicit essential confirmations and unresolved hard
positions still gate readiness. A missing snapshot fails closed. Full recap
retains correction/removal and matching-essentials review; repetitive privacy/
non-personality boilerplate is removed from presentation, not legal controls.
