# Matching
`scoring.ts` is framework-free typed directional comparison. Unknown constraints
remain pending, no arbitrary categorical numeric distances, no sensitive-identity
score. Dimensions/domains normalize separately; mutual harmonic mean penalizes
one-sided fit. The initial thresholds are configurable heuristics, not validation.

Authenticated repositories use database supply/discovery RPCs integrated in migration
120000. Only safe public fields leave the DB. Availability is no promise of interest.
No public/global candidate browse. Block/cohort/capacity guards run again at interest.
The authorized runtime recomputation reads actual feature states, checks readiness,
scores a bounded SQL shortlist and stores both profile versions; checkout refreshes
this state before SQL rechecks. `feasibility.ts` separately compares curated accepted
cities and explicit predictable meeting windows. Variable schedules stay unresolved;
known disjoint windows require clarification, never invented compromise.

Model `mutual-v5` normalizes fit only across comparable known dimensions. Optional
unasked fields are not zero fit. Core-breadth coverage uses two comparable features
per domain and a five-domain target, reduced for explicitly high-priority gaps.
Only ordinary features get default importance; personal scoring needs explicit
priority and acceptance. Hard boundaries still gate regardless of their weights.
These are provisional engineering heuristics, not psychological accuracy or the
fraction of all 240 registry keys answered. Categorical band
comparators remain supported for legacy values. Directed sets, numeric ranges and
explicitly allowlisted set/range/timeline overlap conditions are now implemented in
`comparators.ts`. Invalid/empty/open-ended values remain unknown; a declared unknown
condition never falls back to ordinary similarity. A numeric range acceptance
requires containment; overlap requires the explicit overlap rule.

Practical feasibility accepts typed meeting-window sets and mutually confirmed
distance with overlapping real reunion windows. It never derives consent from own
flexibility. Actual typed elicitation is integrated and exercised by
`smoke:typed-matching`. Household/financial/relocation declarations now have an
owner-only UI/API (see below). SQL version guards/defaults advance
together via 121300/121600 and the additive bilateral-arrangements migration; no old-model cache reuse. `smoke:scoring` and disposable `smoke:db`
passed for this primary change. Hosted content-based matching remains unverified.

Own preview is `/profile/preview` and guarded `/api/v1/profile-preview`. Publishing
is separately off by default: six fixed ordinary, confirmed, shareable topics only.
The same statement projection is used for authorized recommendations. Own export
includes the publishing switch in its existing profile projection. No free
arbitrary-user endpoint was added.

Migrations 121500/121600 fix selection-vs-stored-rank ordering and cap seven-day
distinct-viewer exposure (20 default). A private allocation row serializes new evaluation
batches, not pair transitions; this is not a scale claim. Database smoke covers
preview/publish consent, stale-version/helper denial, exposure cap and config denial.
Supply and allocation use the same recipient rule; pending interests are not
reallocated. Private media requires the current scoring model. Explicit distance
refusal gates cross-city proposals; missing bilateral arrangement consent stays
pending. Empty accepted sets are explicit rejection.

## F02 bilateral alternatives (local implementation, primary integration required)

`/profile/arrangements` and `GET/PUT /api/v1/me/arrangements` persist independent
schema-v1 declarations using optimistic `profileVersion`. `null` is undeclared;
`[]` explicitly permits no alternatives. Fixed household plans protect both careers
and divide remaining chores/planning equally. Financial choices permit separate
discretionary spending/shared bills or joint essentials plus personal allowances.
Up to three explicit destination/date-window alternatives may be declared.
No free-text conditions, automatic answer reinterpretation, or partner edits.

`evaluateAccommodations` checks both independent declarations, confirms household/
career and spending evidence before labeling those options possible, and suppresses
alternatives for rejected or unresolved hard constraints. It never raises generic
fit/coverage scores. `practicalFeasibility` accepts optional declaration arguments:
shared relocation destination plus intersecting moving windows may resolve the
cross-city arrangement gate, but never explicit distance refusal, disjoint meeting
windows, SQL city filters or any scoring hard boundary. Relocation alternatives
also remain unresolved whenever a confirmed hard location/career constraint exists:
current-position acceptance is not proof the hypothetical destination satisfies it.
Alternatives/reasons remain
server-only: no added discovery explanation, story field, game relation or notification.

Migration `20261212175333_bilateral_arrangements.sql` grants owner-only active
SELECT, denies all direct client writes, explicitly grants service-role SELECT,
and locks/rechecks the active account on save. Every save advances profile version
and emits the existing invalidation event. All existing model-authorized SQL
guards/media switch centrally to v5. The existing rights export is preserved under
a revoked internal function and wrapped with own declarations; suspended rights
still work. A deleted-account transition purges the new table immediately, in
addition to account FK cascade.

Primary must wire `loadArrangementDeclarations(ids)` into `recompute.ts`, passing
the two declarations to practical feasibility; see exact snippet in
`docs/progress/M04.md`. Without that integration, persistence works but live
recomputation does not yet use these alternatives. Primary also owns profile/
reflection navigation and shared type/schema documentation updates.

Tests: `npx tsx src/modules/matching/arrangements.test.ts` and
`npx tsx src/modules/matching/arrangements-db.test.ts`. SQL test runs all migrations
on disposable PostgreSQL and checks independent owner/outsider/anonymous/service
access, invalid/stale writes, actual persisted reload/export, model/media guards
and suspended/deleted rights. No remote migration or browser journey is claimed.
