# Research and metrics (M10)

Server-only public API:

- `getResearchConsent(actor)` → current choice (off when absent) + last 100 history rows.
- `setResearchConsent(active,version)` → explicit choice for `2026-12-11`.
- `recordOutcome(outcome)` → positive/dissatisfied/unknown **experience feedback**,
  not verified relationship success or inferred exit.
- `getResearchDashboard(actor)`, `releaseResearchDashboard(actor)`,
  `getOperationalMetrics(actor)` → moderators/admins only, independently guarded in SQL.

Migration `20261211100000_research.sql` follows trust (uses its actor guard).
Tables: public `research_consent`, `research_consent_history`, `aggregate_releases`,
`metric_events`; inaccessible research schema `research.synthetic_cohort`.
Separate purpose-specific consent is explicitly allowed by the master. Identity
consents must not be treated as research opt-in; primary should include this
purpose in its unified consent summary without duplicating its authority.

## Synthetic research release

The migration authors 120 isolated fictional fixtures with explicit synthetic
consent; they have integer fixture IDs, **no app-account IDs**. There are 80 open
and 40 not-sure/not-open relocation responses. Counts are computed from those rows,
not hardcoded into the dashboard; no real research participation is claimed.
App-member consent does not copy individual data into the fixture cohort.

One fixed binary partition, no filters/cross-tabs/sensitive segmentation/raw
download; **both** group and complement must be >=30. Suppressed cells have `count:
null`. A 29/40 partition suppresses both cells; 30/30 passes. There is no exposed
denominator that reverses suppressed output. SQL serializes releases and returns
the existing snapshot for 24 hours. GET never creates a release. Snapshots are
timestamped; a future withdrawal affects future processing, not historical
genuinely anonymous releases. This fixed synthetic demo is not suitable for
external research release or proof of anonymity/differential privacy.

## Operational metrics

`20261211120400_trust_integration.sql` replaces initial null metric stubs with
actual joins over the implemented membership/payment/connection/outcome tables.
Actual counts from evaluation accounts, excluding staff and deleted accounts.
Separately count active, paused, suspended, exited-with-unknown-outcome, last-active
unknown, inactivity over 30 days, self-reported positive/dissatisfied/unknown and
no feedback. States overlap and there is no invented conversion rate.
Demo activations/paying-cohort denominator require succeeded simulated order and
payment records attached to memberships. Mutual interests count persisted bilateral
connections; qualified introductions count qualified state or both confirmations,
including closed qualified connections. Latest explicit exit feedback separates
`found_connection`, `dissatisfied`, and unknown/no response, and is counted as an
exit only when discovery is exited. Experience feedback remains separately labelled.
There is no inferred conversion rate or real business traction claim.

All known research consent/history/feedback rows are erased and verified by the
scoped deletion pipeline. Synthetic research fixtures contain no member IDs and
are not affected by app-account erasure. The predefined aggregate/suppression
boundary is unchanged.

Routes: `/admin/metrics`, `/admin/research`;
GET/POST `/api/v1/research/consent`; POST `/api/v1/research/outcome`;
GET `/api/v1/admin/metrics`; GET/POST `/api/v1/admin/research`.
All APIs use shared no-store/auth/origin/rate-limit transport. Direct SQL release/
metrics functions independently require active evaluation staff. Research schema
has no browser grants; raw consent/history/feedback is own-only and RPC-mutated.

## W11/W12 consent authority

`research_consent` plus append-only `research_consent_history` is the sole
aggregate-research authority. Profile links to Settings rather than maintaining a
second checkbox. Both legacy `identity_set_consent('research',...)` and the research
endpoint call `research_set_consent`, preserving one current state and history.
The additive 121000 migration moves legacy records without overriding an existing
research withdrawal, then removes duplicate `consents` research rows.

`GET/POST /api/v1/research/consent` uses rights-only verified auth. Suspended members
can read their own choice/history and withdraw, but cannot newly opt in. Deleted
or cross-cohort accounts cannot use this path. Research fixture releases remain
isolated from app-member contributions and their existing staff guards are unchanged.
