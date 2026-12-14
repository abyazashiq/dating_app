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
- Rollout pending.
