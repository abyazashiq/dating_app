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

Actual counts from evaluation accounts, excluding staff and deleted accounts.
Separately count active, paused, suspended, exited-with-unknown-outcome, last-active
unknown, inactivity over 30 days, self-reported positive/dissatisfied/unknown and
no feedback. States overlap and there is no invented conversion rate.
Membership activations, mutual interests, qualified introductions and classified
exits remain **null/unavailable**, not zero or fake achievements, until owning
modules supply approved queries. No real business traction is claimed.

Routes: `/admin/metrics`, `/admin/research`;
GET/POST `/api/v1/research/consent`; POST `/api/v1/research/outcome`;
GET `/api/v1/admin/metrics`; GET/POST `/api/v1/admin/research`.
All APIs use shared no-store/auth/origin/rate-limit transport. Direct SQL release/
metrics functions independently require active evaluation staff. Research schema
has no browser grants; raw consent/history/feedback is own-only and RPC-mutated.
