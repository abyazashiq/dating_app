# Profile controls and assessment latency — 2026-12-14

## Requirements recorded before implementation
- Owner requests improved details-page buttons and age sliders rather than
  number boxes. Treat details as the existing onboarding/profile essentials.
- Keep existing saved preferences, inclusive 18–120 limits, ordered age bounds,
  required/optional clarity and server validation. Native sliders must support
  keyboard input, visible current values and accessible labels.
- Assessment content already ships together. Investigate redundant per-answer
  database reads and repeated selection work rather than inventing a content
  fetch/batch problem. Preserve revisions, idempotency, branch/consent eligibility,
  private no-store responses and confirmed-save-before-advance.
- Verify regression behavior and report measurements honestly; no claimed live
  speedup without observing it. No changes to real payment/email configuration.

## Evidence
- Implemented age sliders/ordered crossing, selected preference and avatar tiles,
  larger save/continue/preview actions; no new dependency.
- Cached public selector lookups and memoized derived selection within the current
  workspace snapshot. Private server responses remain no-store, no shared cache.
- One-page incremental load removes two redundant state reads (8 → 6 queries)
  and parallelizes evidence/state reads (4 → 3 sequential network waves). Normal
  POST has two such loads plus the existing transactional commit. Fences, paging,
  authorization, revisions, idempotency and consent behavior remain.
- Local historical selector parity: 36 cases against `fe0ad24`; 400 synthetic
  calls measured 4375 ms before / 137 ms after in one run. This is CPU-only,
  includes synthetic dense snapshots, and is not a hosted per-answer latency claim.
- Content validation, readiness flow, 1042 incremental/full-oracle transitions,
  and 13 actual disposable SQL commits/replay/branch/purge checks pass.
- Production build and initial lint/typecheck/docs/host gates passed.
- Local production browser passed 320/390/1280 profile widths, slider keyboard/
  min/max/crossing/submitted FormData and no overflow. No profile was saved.
- Actual cookie-authenticated GET returned owner assessment and private no-store;
  777 ms from this local runner in one observation, not an answer-save benchmark.
- Fully intercepted assessment checks passed single initial load, synchronous
  duplicate guard, failed-save stays put, exact-command retry and confirmed next
  question without another fetch. No real assessment answers changed.
- Auth 400/429/mobile/legal/login and mocked checkout regressions also pass.
- Source `b406a42` deployed as `DWdpPWrYwZbu1e7BVZPV2ZZsuPM4`,
  Hobby/Node24/iad1, aliased to https://common-ground-evaluation.vercel.app.
- Same profile/assessment/auth/checkout browser checks passed against HTTPS.
  Actual read-only assessment GET measured 4521 ms on this runner in one live
  observation. This remains material latency; local selector CPU improvements
  must not be presented as a measured live save speedup. Real end-to-end answer
  writes were not benchmarked, and original account answers/preferences remain
  untouched. Further profiling can isolate server↔database latency/cold starts.

## Single-statement snapshot continuation — requirements before rollout
The first live read remains too slow. Replace the multi-request revision-fenced
reader with one SECURITY INVOKER, owner-RLS SQL statement that atomically reads
account version, session, full evidence and full states under PostgreSQL MVCC.
No caller-supplied owner parameter, anonymous execute, service-role bypass or
shared private cache. Preserve pending/suspended/deleted/adult/onboarding gates.
Test owner/outsider/anonymous/status/age/onboarding cases and >1000 evidence rows.
Keep write transactions and idempotency unchanged. Apply additive migration only
after disposable verification; regenerate official hosted types and document the
hosted timestamp mapping, then deploy and repeat actual read-only HTTPS timing.

Continuation implementation/evidence:
- Added source migration `20261214035110`, hosted `20261214035332`.
  One stable invoker-RLS SQL statement replaces all six interim/eight original
  data reads. All rows are aggregated with no Data API page truncation; no write
  transaction, authorization/comparator semantics or cache generation changed.
- Full 36-migration DB smoke and public-signup security replay pass. Targeted
  actual disposable SQL checks pass owner/outsider/anonymous, pending/suspended/
  deleted, incomplete onboarding, underage and >1100-row completeness. Includes
  independent profile-version advancement; versions are not inferred from the
  assessment revision.
- Hosted function catalog and anonymous/member execute grants verified; official
  hosted types regenerated and exact body equality checked. Post-DDL advisors
  completed security/performance/health with unchanged known warnings (leaked
  password protection, 21 RLS initplan findings, 64 reviewed definer entry points).
- Local production browser actual JWT batched-RPC success and anonymous denial,
  no-store app GET and evidence-not-in-transport checks pass; actual read-only
  GET samples 522/469/477 ms. Same profile/auth/intercepted-save suite passes.
- Snapshot source `daf1b03` deployed as `5QYLYNkfKeTQeJQuQfg33BQofgFa`.
  HTTPS read samples 3933/3839/4101 ms confirmed that batching alone did not
  resolve the hosted network latency. UI/security/intercepted-save checks pass.

### Function/database proximity — requirements before rollout
The batched-reader HTTPS samples remained 3933/3839/4101 ms. Read-only Supabase
Auth/Postgres log aggregation independently reports `ap-south-1` (Mumbai).
No source region configuration existed. Official Vercel docs allow one selected
region on Hobby. Add `vercel.json` with only `bom1`, colocating server functions
with the existing database without paid upgrades, multi-region resources or a
database move. Repeat HTTPS timings and original authorization/UI checks; build
location alone is not evidence of function runtime location.

Final source `4718de5` deployed as `2CW1qjirq9by3CgiuJGKAdFa3dBN`, ready
and aliased to https://common-ground-evaluation.vercel.app. Vercel inspection
explicitly reports function artifacts in `bom1` (the build itself ran in iad1).
Actual HTTPS authenticated no-store assessment GET samples are **508/579/325 ms**
from the same runner, versus 3933/3839/4101 ms before region pinning. These are
three read-only samples, not a guarantee, full-answer-save benchmark or cold-start
SLA. Actual JWT own-snapshot/anonymous denial, profile 320/390/1280, intercepted
assessment duplicate/error/same-command retry/advance and auth/checkout checks
pass. Independent original A/B persisted sessions/supply/reciprocal discovery and
cross-user/free/no-supply denials also pass; no connections or credit usage.
Original profile/assessment data untouched. No paid resources/mail configuration
changes. Local build then sequential typecheck, lint/content/docs/host gates and
36-migration DB/signup plus targeted SQL/incremental checks passed.
