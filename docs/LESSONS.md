# Mistakes and prevention

Log actual mistakes here with date, impact, correction, and prevention. This is not
a list of hypothetical incidents, and must not contain credentials or private data.

## 2026-12-11 — Starter configuration mismatch
- Cause: official example retained the legacy ESLint FlatCompat config, a mismatched
  Next ESLint version, and experimental Cache Components despite the stable brief.
- Impact: agents observed root lint/build configuration blockers, not domain failures.
- Correction: native Next 16 flat ESLint exports, aligned dependency, cacheComponents
  removed, explicit Webpack commands for Windows node_modules junction worktrees.
- Prevention: validate resolved starter configuration, not only starter name; exclude
  `.worktrees` from TypeScript/lint and run full gates after integration.

## 2026-12-11 — Windows launch arguments and background lifetime
- Cause: PowerShell npm wrapper consumed split `--port 3000` arguments; the first
  direct background start also used a 10-second lifetime.
- Impact: neither command left a running app.
- Correction: launch `node node_modules/next/dist/bin/next dev --webpack --port 3000`
  with an explicit one-hour tool timeout. HTTP checks subsequently returned 200.
- Prevention: use the direct Node entry for scripted Windows port flags; distinguish
  server readiness from process lifetime and verify HTTP, not just a “Ready” line.

## 2026-12-11 — Parallel route/schema seam mismatch
- Cause: trust supplied a second `/safety` route through a route group and named
  block columns `blocker_id/blocked_id`, while primary initially used `user_id/target_id`.
- Impact: duplicate route build conflict and integration SQL compile failure.
- Correction: retain M11's public safety route, M09's member safety controls; align
  primary hard filters to actual trust columns and include restriction/focus gates.
- Prevention: primary checks route URLs across groups and actual SQL columns at every
  handoff; disposable PostgreSQL migration smoke runs before remote migration.

## 2026-12-11 — Transaction review caught lifecycle gaps
- Review found direct Supabase mutation RPCs lacked fixed internal limits, plan
  delivery days were read at payment rather than snapshotted, expired balances
  blocked replacement purchase, personal hard unknowns were skipped, and released
  reservations could not qualify later.
- Correction: fixed SQL operation limits, immutable order active_days, unexpired lot
  balance, personal boundary clarification, generation-keyed atomic re-reservation.
- Prevention: review direct RPC access separately from Next handlers and test
  lifecycle transitions, not only the happy-path first payment/match.
- Matching adapter was correctly identified as unfinished integration, not accepted
  working functionality; it remains a blocking task until assessment handoff.

## 2026-12-11 — Multi-feature scenarios broke seed ID assumptions
- Cause: the seed adapter assumed every question ID was also a registry feature ID.
  Adding three original multi-feature scenarios made that assumption invalid.
- Impact: offline seed check stopped before any remote seed write.
- Correction: inspect `question.featureIds` for essential selection and generate
  preference corrections by feature definitions/direct response, not question IDs.
- Prevention: run the integrated seed check whenever content or graph shape changes;
  question and feature IDs are separate contracts even when many currently match.
