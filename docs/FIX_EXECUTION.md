# Audited-gap fix requirements and execution record

Created **2026-12-12 before implementation** at source `d608c6d`, per owner request.
Authority: unchanged `../ReadMeSetupCodebase.md`; findings:
`COMPLETION_AUDIT.md`; canonical packages: `REMAINING_WORK.md`.

## Rules and status vocabulary

Each item records requirements first, then implementation/evidence/limitations.
Use **planned**, **implementing**, **local verified**, **hosted verified**,
**blocked** or **remaining**. Do not check off a requirement for code presence,
partial seed or mocked tests alone. Record exact commits/commands after execution.
No resets, evaluator password changes, paid resources, real payments, private
values in docs/logs or unreviewed deployment. Existing seed journal is preserved.

## F01 — Show the configured support contact

- Master §§4.2,14; P01,T02; W17.
- Read and validate `SUPPORT_EMAIL` server-side. Only the intended public contact
  address, never env objects or operational keys, may reach the UI.
- Display an accessible usable contact on safety/legal/privacy and a linked
  settings destination. Missing/invalid configuration must render honest fallback,
  not a fake address or unsafe URL.
- Follow installed Next.js guidance; avoid stale build-time-only behavior where
  runtime configuration is intended.
- Acceptance: configured/missing/malformed/injection-like inputs; browser observes
  usable contact without private configuration exposure.
- **Before status:** planned. **After:** local verified: request-time server contact
  component and safety/legal/settings links added; conventional/malformed/injection
  pure checks, lint, production build and sequential typecheck passed. Actual
  configured contact/mailto rendered on safety/privacy/terms at mobile width in a
  production localhost browser. Not a deployed HTTPS/support-delivery claim.

## F02 — Explicit bilateral cross-feature accommodations

- Master §9.1; M02; W06.
- Add bounded structured declarations for household division alongside career
  constraints, financial arrangements across differing spending preferences, and
  feasible relocation alternatives. No free-text executable conditions.
- Independently authored choices are required from both people; own flexibility,
  unknowns, inference or one person's acceptance never creates pair consent.
- Hard boundaries remain authoritative. Accommodation must not silently raise a
  score across a rejected non-negotiable, expose private arrangements, mutate a
  partner or conflate possible arrangements with mutual romantic interest.
- Persist through authenticated, versioned, no-store, RLS-protected services/UI.
  Keep the 240 canonical registry keys intact; do not reinterpret old answers.
- Version all scoring caches/SQL guards/media authorization together if decision
  semantics change. Recheck notification/game/media as well as discovery.
- Acceptance: real declaration → persisted load → bounded pure evaluation,
  both/one/neither opt-in, disjoint/unknown/hard-conflict cases, privacy projection,
  current-model cache authorization and old-model denial.
- **Before status:** planned. **After:** implementing in isolated arrangement track;
  superseded by integrated local and hosted evidence below.

### F02 review correction — recorded before changing evaluation-date semantics
- Correctness review found overlapping relocation windows could be entirely in
  the past yet still establish a possible cross-city arrangement.
- Require an explicit UTC evaluation date; only the still-current intersection
  can establish relocation feasibility. Test expired, partly elapsed and future
  declarations. Do not delete or rewrite a user's historical declaration.
- Bound score expiry and recommendation validity at the UTC evaluation-day
  boundary so cached authorization cannot carry an expired calendar decision
  into the next day. Existing connections remain unaffected.
- Use a forward model `mutual-v6` authority/default migration (not a historical
  v5 migration edit); v5 snapshots cannot authorize new discovery/media/interest.
- **Before status:** reviewer-confirmed correctness gap. **After:** local verified;
  forward v6 migration applied remotely. Expired/partial/future/invalid-date tests
  and persisted current/old-model media gates passed.

## F03 — Use generated database types at client/repository seams

- Master §15; D01,T05; W14.
- Parameterize public SSR/browser and private Supabase clients with the generated
  `Database` schema. Use generated RPC names/arguments and table write shapes at
  repository boundaries, not a global `any` or a generated-but-unused snapshot.
- Preserve validated domain DTOs and runtime authorization. Convert JSON/domain
  shapes explicitly without weakening checks or reading secrets in clients.
- Regenerate/merge types after any newly integrated migration.
- Acceptance: compile-time rejection of invalid table/RPC names/arguments,
  production build/typecheck, unchanged domain and provider authorization behavior.
- **Before status:** planned. **After:** local verified: reviewed `1c38ae3` integrated
  as `656704d`; all production clients use generated Database and typed RPC calls.
  Root typecheck and targeted JSON/type seam checks passed. Official hosted types
  regenerated after F02; v6 changes defaults only, not TypeScript shapes.

## F04 — Dependency-aware assessment recomputation

- Master §8; A08; W02–W05.
- Determine affected responses/features from actual answer edits, prerequisites,
  branch activation/deactivation, corrections and consent withdrawal.
- Recompute evidence/state only for affected keys; preserve unrelated values and
  required monotonically increasing revision semantics. Do not use old evidence
  from a now-inapplicable branch or keep withdrawn restricted data.
- Full recomputation remains an independent oracle for targeted equivalence
  checks, not the normal write path.
- Acceptance: answer/edit/reopen/skip, multi-feature evidence, parent branch
  changes, conflict/correction precedence, mixed content versions and restricted
  withdrawal match authoritative full derivation. Persisted SQL checks pass.
- **Before status:** planned. **After:** local verified; `9080244` integrated as
  `d9886ff`. Root checks passed for 1,042 actual-content oracle-equivalent
  transitions and 13 persisted incremental SQL commits. Provider edit flow remains.

## F05 — Complete the interrupted actual seed safely

- Master §18; D02; W19.
- Verify no seed process is running; remove only the known stale lock, never the
  journal. Resume original randomized credentials and deterministic operation keys.
- Preserve user edits/deletions/credits. No fake matching scores or timestamp
  refresh to manufacture activity/supply. Confirm actual-content readiness and
  genuine isolated aggregate release using real Auth.
- Acceptance: seed exits successfully with assessment/research complete, expected
  fixtures/entitlements, original A/B unconnected, private ACLs/ignores intact.
- **Before status:** interrupted/partial: 28 Auth/app accounts, 25 memberships,
  18 assessment sessions; journal completion flags absent.
- **After:** original seed completed successfully with both assessment/research
  complete and original journal retained. F06a separately extends actual-content
  supply after real browser checks exposed insufficient compatible fixtures.

## F06 — Provider-backed acceptance and authenticated UX

- Master §18.1; P02–P04,A01,A03,A07,M04,M06,G02,H02,T04,T05,D03; W15,W20.
- Run real independent browser login/assessment/supply/checkout/discovery,
  mutual connection, games/hidden answers/reveal/WHY/chat/qualification checks.
- Exercise free/no-supply/outsider, direct REST/RPC and actual provider media,
  moderation, export/deletion/withdrawal/retry. Prefer separate disposable fixtures
  for destructive smoke; do not consume the fresh evaluator A/B flow unnecessarily.
- Verify concurrent pay/interest/capacity behavior by stored invariants, not HTTP
  success alone. Check mounted typed controls, stale reads and no-store.
- Acceptance: redact all evidence; no raw passwords, answers, messages or tokens.
  Local hosted-backend checks are distinct from final public HTTPS acceptance.
  Timed human/bias review cannot be fabricated by automation.
- **Before status:** implementation/local tests exist; real journeys unverified.
- **After:** partial hosted verification: independent real A/B browser logins,
  persisted sessions, sufficient supply and bilateral recommendations pass on
  production localhost with actual hosted Auth/database. Cross-user profile REST
  read and free discovery denied; no-supply fixture remains insufficient. Neither
  evaluator connected or spent/reserved credits. Remaining full journeys above
  are not implied by these checks.
  Continued disposable HTTPS verification passed mounted declaration save/races,
  populated REST isolation, actual private Storage normalization/stream/outsider
  denial, export and reauthenticated account erasure with provider Auth/Storage
  cleanup/stale denial. Both new disposable identities were erased; no original
  evaluator credentials/answers/credits were changed. Full lifecycle remains.

## F07 — Migration history and advisor review

- Master §§15,18; T05; W18.
- Preserve applied SQL; reconcile local/MCP versions using a documented supported
  workflow before future CLI push. Never reapply all existing migrations.
- Review intentional definer APIs, deny-all tables and actual performance issues;
  no blanket removal of authenticated functions or indexes.
- Acceptance: observed history agreement or explicit remaining limitation,
  new migrations locally verified before authorized remote application.
- **Before status:** mapping documented; history unreconciled, findings disclosed.
- **After:** not yet changed.

## F06a — Newly observed actual-content fixture supply defect

Recorded **before this corrective seed change**, after the original seed completed.
- Real A/B browser Auth succeeds, but A's actual 24 candidate scores have only
  one directional/mutual score above the required thresholds; supply honestly
  refuses activation. The offline seed test proved A/B fit/rank, not >=5 fit supply.
- Add six explicitly fictional paid support fixtures using the original journal
  and real Auth/assessment/credit bootstrap. Their authored answers mostly share
  the A/B starting story with a small explicit ordinary difference, and broader
  declared acceptance. Preserve every original account/password/response/credit.
- Persist the expanded journal before Auth calls; invalidate only seed adapter
  completion when new fixtures are appended, not existing evaluator data.
- Add an offline real-content guard requiring >=5 threshold-eligible practical
  candidates for both A and B, and retain the unconnected highest-fit A/B case.
- Never reduce product thresholds, fabricate score rows or claim demo users are
  real supply. Resume new fixtures idempotently and verify actual browser supply.
- **Before status:** discovered provider-backed acceptance blocker.
- **After:** offline 32-plan real-content checks now require >=5 eligible
  candidates for both evaluators and pass. Additive seed exited successfully with
  assessment/research complete, original journal preserved. Actual independent A/B
  browser supply and recommendations passed after integrated production rebuild.

## F08 — Notices and copied-source provenance

- Master §§0.1,2; D01; W16.
- Recover complete exact-version notices from installed/pinned official sources.
  Record actual upstream evidence or replace uncertain copied snippets with original
  implementations; never invent an upstream commit to clear a checkbox.
- Acceptance: regenerate notices and validate final lockfile/source attribution.
  Unresolvable evidence stays explicitly remaining.
- **Before status:** 11 notice gaps plus copied starter/shadcn provenance gaps.
- **After:** nine reviewed full notice supplements recovered with source manifest;
  regenerated inventory now has two unresolved installed notices (`dlv`, `stable-hash`).
  Original copied-source revision limitations remain explicit; no invented origin.
  Further exact-release investigation found no full LICENSE in either npm
  gitHead; dlv's old author link now serves unrelated content. Evidence retained
  in `licenses/UNRESOLVED.md`; gaps remain two, not falsely cleared.

## F09 — Authorized no-cost deployment and final HTTPS gates

- Master §18; D03–D05; W17,W21,W22.
- Verify free-plan eligibility for this evaluation, actual Auth Site URL/exact
  callbacks/recovery and email capabilities, securely configured modern API keys.
- Push reviewed source and deploy only within existing owner authorization and
  confirmed no-cost eligibility. No paid plan selection or invented URL.
- Acceptance: real pushed/deployed revision, HTTPS journeys/PWA/install/offline/
  private-cache checks and documented operator/evaluator handoff.
- **Before status:** access authorized; host eligibility/config/deployment pending.
- **After:** source `4f87560` deployed on Hobby/Node24/iad1 as
  `8JH3Z7iUVfvcaLbiQ8GChiCr1fhX`, aliased to
  https://common-ground-evaluation.vercel.app. HTTPS A/B browser subset and
  public mobile/desktop/dark/offline/cache checks pass. Full acceptance remains.
- **2026-12-13 owner/provider evidence:** owner confirmed personally owned unpaid
  portfolio/job-application demo, not client/company commercial operation. Actual
  team plan is Hobby. After owner disabled data sharing in dashboard, read-only
  API verification returned `dataSharingConsent: refused`. No team-wide setting
  was changed by the agent. Keep explicit private/local/build exclusion rules
  in the deployment upload before uploading any source.
- Project `common-ground-evaluation` created on that Hobby team; assigned verified
  domain `https://common-ground-evaluation.vercel.app`. Modern production keys and
  evaluation/demo flags saved without printing values; server secrets sensitive.
  Node baseline corrected from auto-selected 26.x to 24.x. `.vercelignore`
  explicitly excludes private/env/worktree/build files. Owner reports Supabase
  Site URL and both exact callback/recovery URLs saved; this is owner attestation,
  not independently observed email delivery. Deployment is now observed; push
  succeeded through `4cbab3d` with actual `git push origin master`.

## F10 — Integration, documentation and final gates

- Primary owns this file and shared docs. Parallel implementation uses isolated
  worktrees with nonoverlapping ownership and module progress reports.
- Before changes, commit this requirements record. After fixes, append evidence
  and limitations here and reconcile queue/checklist/audit/verification/runbooks.
- Gates: lint, content/docs validation, host-limit check, production build then
  standalone typecheck (sequential), targeted DB/content/authorization smokes.
- Keep master unchanged; no checkbox for human/provider/host results not observed.
- **Before status:** requirements recorded; implementation not started.
- **After:** pending.

## Execution journal

### Three live flows — requirements before execution (2026-12-13)
- Owner requested actual checks of (1) demo payment → mutual connection →
  independent game/reveal/WHY → chat → qualification/credit lifecycle,
  (2) reports/moderation/enforced restrictions and (3) retry recovery.
  Human review is explicitly excluded.
- Use a new exclusive private journal and new fictional pair/staff/retry identities;
  never reuse deleted disposable identities or alter original evaluator fixtures.
  Staff bootstrap is limited to the new journaled staff accounts. Populate the
  pair through authored assessment derivation/commit RPCs, not injected scores or
  entitlements; acquire membership only through real demo checkout.
- Verify repeated/concurrent payment and interest by actual ledger/connection
  rows; hidden partner answers via actual REST before reveal, persisted chat,
  qualification exactly once, outsider denials and audited moderation.
- Exercise actual HTTPS admin retry of a deliberately interrupted pending
  deletion, including denied member/moderator access and provider erasure.
  Do not sabotage shared providers, forge receipts, backdate retry cooldowns,
  weaken safety barriers or claim a real provider outage from a controlled
  interrupted-worker scenario. Distinguish that coverage explicitly.
- Record safe resumable checkpoints; on failure preserve state and diagnose,
  never reset/regrant/delete another fixture to make the smoke pass.
- **Observed defect before fix:** live game create returns HTTP500 after checkout/
  interest/reservation pass. `games/api.ts` closes over the original request while
  `handleApi` drains/reconstructs bounded mutation bodies. Read JSON only from
  the guarded callback's request. Regress create/action/round/read adapters after
  original-body consumption; retain origin/size/auth/no-store boundaries. Redeploy
  reviewed fix and resume the same paid fixtures rather than hide the failure.

### Next verification pass — requirements recorded before changes (2026-12-13)
- F08: resolve the two installed notice gaps only with complete upstream notices
  tied to exact npm release metadata/immutable source. Record hashes and evidence;
  do not relabel an SPDX identifier as a complete notice or invent provenance.
- F09/F10: reconcile stale README/map/submission launch statements against the
  observed deployment, seed and HTTPS results. Preserve explicit remaining gates.
- F06: extend authenticated HTTPS checks without changing evaluator A/B answers,
  arrangements, passwords, connections or credits. Prefer own-data read checks and
  a separately journaled disposable fixture for mutation tests; no broad resets.
  Validate own-only/no-store arrangements/export and unauthorized REST/RPC denial.
  Record actual observations separately from local SQL/pure test coverage.
- Disposable provider smoke: explicitly confirmed, single-run private journal
  created exclusively before Auth calls; two randomized fictional adult accounts
  use the existing invite and no membership or fabricated matching data.
  Never overwrite/recreate an existing smoke journal or an erased identity.
  Exercise mounted declaration save/reload, same-revision concurrent saves (one
  winner), actual populated owner/outsider REST isolation, actual image
  normalization/private streaming/outsider denial and reauthenticated own-account
  deletion with retained media. Verify provider Storage/Auth cleanup and stale
  token denial. Only these newly created disposable identities may be deleted;
  existing evaluator fixtures are never cleanup targets. Persist safe checkpoints,
  stop on any failure, and do not manufacture cleanup receipts.

### HTTPS smoke extension — requirements before change (2026-12-13)
The existing hosted-backend browser smoke deliberately permits localhost only.
After actual deployment, extend its destination guard to permit only the exact
assigned production HTTPS origin, without wildcard/subdomain matching, URL
credentials, custom ports or non-root paths. Never send private fixture
credentials to an arbitrary `SMOKE_BASE_URL`. Keep original A/B credits and
connections untouched. Passing this subset does not mean full HTTPS acceptance.

| Date | Item | Action / evidence | Result / limitation |
|---|---|---|---|
| 2026-12-12 | F01–F10 | Requirements and acceptance criteria recorded before code changes | Planned; no fixes claimed |
| 2026-12-12 | F01–F04 | Plan committed as `a96f8fb`; three isolated tracks launched; primary implements support contact | In progress; no shared-file concurrent edits |
| 2026-12-12 | F05 | Rechecked no seed process; removed only stale lock; resumed original evaluation-only seed | Running; completion not yet observed |
| 2026-12-12 | F01 | `npm exec -- tsx scripts/check-support-contact.ts`; `npm run lint` | Passed; browser/build checks still pending |
| 2026-12-12 | F01 | `npm run build`, then `npm run typecheck`; Playwright production-localhost safety/privacy/terms at 390px | Passed: configured runtime mailbox/mailto, no horizontal overflow; no private config printed |
| 2026-12-12 | F05 | Resumed actual seed exited successfully; assessment/research both complete | Existing journal/credentials preserved; provider journey acceptance still separate |
| 2026-12-12 | F03 | Reviewed and integrated `1c38ae3` as `656704d`; root typecheck and JSON/type seam smoke passed | Generated types active at production clients; future arrangement type regeneration pending |
| 2026-12-12 | F06/F06a | Real browser A/B logins succeeded; actual supply failed, diagnosed using redacted aggregate score counts | F06a requirements recorded before additive fixture correction; no false acceptance |
| 2026-12-12 | F06a | Added six authored support fixtures without editing old fixtures; `npm run check:seed` now covers 32 plans and >=5 actual threshold-qualified candidates both ways | Offline guard passed; additive real Auth/assessment seed running |
| 2026-12-12 | F08 | `npm exec -- tsx scripts/recover-notices.ts`; `npm run notices` | Nine full supplements/source hashes retained; gaps reduced 11 → 2, not claimed fully resolved |
| 2026-12-13 | F02/F04 | Reviewed integration; arrangement pure/SQL, incremental oracle/SQL, full DB smoke | Passed; v5 then forward v6 migrations applied remotely; all 62 public tables have RLS, anon function execute count zero |
| 2026-12-13 | F06 | Production build then standalone typecheck, lint; communication/games/rights suites | Passed; communication replayed all 33 migrations twice; rights 46 assertions, games 1,086 SQL/pure parity comparisons |
| 2026-12-13 | F05/F06a | Additive seed complete; actual hosted Auth browser smoke | Passed; 34 accounts, 31 memberships, 32 assessment sessions, one aggregate release, zero connections |
| 2026-12-13 | F09 | `vercel deploy --prod` from 4f87560; exact-production-origin hosted Auth smoke; `npm run smoke:browser` against HTTPS | Build/alias and all selected checks passed; no full lifecycle/manual install/mail delivery claim |
| 2026-12-13 | F09/F10 | Post-smoke lint/typecheck/docs checks; commit 4cbab3d and actual `git push origin master` | Passed; remote advanced from 2857cac to 4cbab3d, including all reviewed fixes; full product acceptance incomplete |
| 2026-12-13 | F06 | Opt-in own-data HTTPS smoke | Passed: mounted drafts/discard, no-store, own export and unsafe-write denials; no A/B save |
| 2026-12-13 | F06 | One-shot disposable HTTPS private-data smoke | Passed: save/race/RLS, actual image Storage/private stream, own export, reauthenticated deletion and provider Auth/Storage erasure. Both new identities erased, private journal retained |
| 2026-12-13 | F08/F10 | Exact-release license trees/author links reviewed; README/map/submission/recovery/checklist/queue reconciled | Two notice gaps remain with reproducible evidence; obsolete launch claims superseded, no full acceptance claim |
| 2026-12-13 | F10 | Lint, content/docs/host-limit validation, production build then sequential typecheck, diff whitespace and private-ignore checks | All passed; no runtime/schema changes in this provider-check/documentation pass |
| 2026-12-13 | F06 | New authored pair; real HTTPS concurrent demo payments and interests | Passed: one membership/grant per member, one connection/two reservations; then genuine game-adapter HTTP500 observed, no reset |
| 2026-12-13 | F06 | Game adapter uses bounded callback request; actual drained-body adapter regression added to game smoke; local gates then deployment 5e75452 | Passed build/type/lint/content/docs/host limits/games; production alias updated, live lifecycle resumed |
| 2026-12-13 | F06 | Controlled interrupted pending-deletion HTTPS admin retry | Passed worker barrier/member/moderator denials/recovery/audit/actual Auth erasure/idempotent repeat; not a simulated shared-provider outage or backoff bypass |
| 2026-12-13 | F06 | Same-fixture lifecycle resumed on deployed 5e75452 | Passed all six independent-answer/reveal/WHY mechanics, chat/dedup/browser reload and exactly-once qualification. Sixth-mechanic check stop resumed from genuinely revealed state; no invented second defect |
| 2026-12-13 | F06 | Live report/moderator action and suspended-rights verification | Passed member denial, actual audit/suspension, synchronous closed pair access and suspended own export |
| 2026-12-13 | F06/F10 | New-fixture cleanup and original A/B final HTTPS smoke | All five new Auth identities erased through app/retry; original A/B fresh login/supply/discovery/zero-credit-usage and denials pass. Human review excluded |
