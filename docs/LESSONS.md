# Mistakes and prevention

## 2026-12-14 — A count-based product milestone must count actual questions
- Cause: the previous readiness heuristic counted inferred features/domains while
  the displayed progress counted explored/skipped prompts. Neither represented
  the owner's newly specified five answered questions in every broad area.
- Fix: share an explicit response-based eight-area policy across selection,
  progress and server readiness; test SQL parity against the same real definitions.
  Skips, duplicate IDs and multi-feature effects cannot inflate completion.
- Prevention: clarify “field” before choosing a threshold, preserve hard-constraint
  review and update all cached authorization generations. Test actual free/paid
  write boundaries, not just visible buttons.

## 2026-12-14 — Copy changes must not rewrite immutable question versions
- Cause: generic privacy/non-label reassurance appeared in every question and
  early recap, distracting from the task and creating concern.
- Fix: filter this boilerplate at presentation, defer recap to the initial
  milestone, and retain useful input instructions and real consent controls.
- Prevention: keep UI narration separate from immutable question/evidence
  definitions and audit public journey copy when the membership flow changes.

## 2026-12-14 — Local speed does not establish hosted database proximity
- Cause: hosted functions had no source-pinned region while Supabase Auth/
  Postgres logs identify Mumbai. Faster selection and batched reads alone still
  left ~4-second HTTPS reads.
- Fix: select the single Hobby function region `bom1`, inspect actual function
  artifacts (not build-machine region), and remeasure authenticated HTTPS.
- Prevention: locate application compute and database together; compare actual
  hosted timings. Three new read samples were 508/579/325 ms, not an answer-write
  or cold-start guarantee. Preserve the earlier slow observations in evidence.

## 2026-12-14 — Avoid repeated graph resolution and redundant private reads
- Cause: each question candidate rebuilt the same active-response graph; status
  renders reran selection. Incremental revision fences also fetched unused states,
  and evidence/state reads ran sequentially.
- Fix: resolve activation once, cache immutable public lookups, memoize selection
  until its input snapshot changes, skip unused fence state reads and parallelize
  independent reads inside the same fences.
- Prevention: compare selector outputs with the prior version, test branch/
  withdrawal/retry behavior and distinguish selector CPU timings from real network
  saves. Never trade fresh private consent/state for a shared cache.

## 2026-12-14 — Generic Auth failures hide actionable provider errors
- Cause: signup replaced every provider error with a blanket failure message.
- Impact: rejected email addresses and email-send quota exhaustion looked the
  same, encouraging repeated attempts that could not fix the provider limit.
- Fix: allowlisted error-code feedback, in-flight dedup and a manual retry pause.
- Prevention: test real documented 400/429 codes without sending repeated email;
  do not claim generated-link testing proves SMTP/inbox delivery.

## 2026-12-14 — Retry pauses measure elapsed time, not timer ticks
- Cause: decrementing a counter once per timeout extends a pause when the browser
  throttles timers or a device sleeps. Review while adding clock tests found it.
- Fix: retain a deadline and recompute remaining seconds from the current clock.
- Prevention: test a large elapsed-time jump and ensure expiry never resubmits.

## 2026-12-14 — Auth browser doubles need protocol metadata and scoped alerts
- Cause: initial mocked Auth errors omitted the API-version header used by the
  pinned SDK to decode `code`; broad alert selection also matched Next's route
  announcer.
- Fix: model the actual API-version response header and scope the error alert
  assertion to its expected feedback. The mounted 400/429 suite now passes.
- Prevention: inspect the pinned SDK's response contract and avoid treating
  framework announcers as form feedback. No second provider failure inferred.

## 2026-12-14 — Avoid newline-suffixed production flags
- Cause: PowerShell piping a string into environment-variable CLI adds a newline.
- Fix: immediately overwrite using exact subprocess stdin before deployment.
- Prevention: use explicit no-newline input for strict boolean/config values;
  never print secret-valued inputs while diagnosing configuration.

## 2026-12-13 — Wait for streamed form content in browser assertions
- Cause: auth UX check asserted profile labels immediately after navigation load,
  before the asynchronous profile form finished streaming.
- Fix: wait for the actual named profile input before testing required/optional
  properties. Repeated browser run passed; no provider outage inferred.
- Prevention: use control readiness, not document-load alone, for streamed pages.

## 2026-12-13 — Use the guarded request after body-size enforcement
- Cause: game HTTP adapter closed over the original Request, while `handleApi`
  consumes its body to enforce the streaming limit and passes a rebuilt request.
- Impact: actual game create/action endpoints returned HTTP500 even though SQL
  game tests passed. The prior no-full-live-acceptance caveat was material.
- Fix: parse only the callback's guarded request, preserving all shared limits
  and authorization. Add an actual-adapter drained-body regression to game smoke.
- Prevention: test HTTP adapter boundaries as well as pure/SQL state machines;
  do not infer working live workflows solely from source presence or local SQL.

## 2026-12-13 — A live old license URL is not sufficient provenance
- Cause: an exact-release README still links to a former license-host domain
  whose URL now returns unrelated content with HTTP 200.
- Impact: treating HTTP success as notice recovery would import unrelated text
  and falsely clear a disclosure gap.
- Fix/prevention: check actual full license/attribution and immutable relationship
  to the package. Reject unrelated HTML, record evidence and retain unresolved
  status rather than substitute guessed copyright terms.

## 2026-12-13 — Native select labels include descendant text
- Cause: provider smoke used an exact "Destination" label while its wrapping
  native label includes select option text in the computed name.
- Fix: role/name-prefix locator scoped to the intended control; repeat passed.
- Prevention: diagnose harness locator failures separately from product/provider
  failures; never log private page content to make assertions easier.

## 2026-12-13 — Calendar declarations age without profile edits
- Cause: relocation evaluation checked bilateral overlap but not elapsed windows.
- Fix: explicit UTC evaluation date, current intersection, cache/recommendation
  expiry by next UTC midnight, and forward model v6 invalidation.
- Prevention: test expired, partly elapsed, future and invalid dates; review
  use-time authorization whenever the clock changes a decision.

Log actual mistakes here with date, impact, correction, and prevention. This is not
a list of hypothetical incidents, and must not contain credentials or private data.

## 2026-12-12 — Current status must supersede historical handoffs explicitly
- Cause: local-handoff and initial-provisioning summaries stayed prominent after
  runtime keys, hosted schema and partial Auth seeding became real.
- Impact: docs incorrectly described missing keys/empty DB/no credentials, while
  older module gaps could be mistaken for unfinished integrated source.
- Correction: master-to-source audit and current queue/checklist/README/recovery
  notes now distinguish actual gaps, unobserved acceptance and historical evidence.
  Interrupted seed is explicitly partial, not complete; its journal is preserved.
- Prevention: update current summaries when provider state changes; keep dated
  evidence intact. Verify configuration is consumed by UI, not merely present:
  the audit found that configured support email still is not displayed.

## 2026-12-11 — Use modern API keys in runtime setup
- Cause: the runtime/server seed configuration retained the master example's
  legacy service-role key variable while public setup already used publishable keys.
- Correction: per owner direction and current Supabase guidance, private clients
  and seed use `SUPABASE_SECRET_KEY` with an `sb_secret_` prefix, not legacy JWT
  keys. Current setup docs and the ignored empty local placeholder are updated.
- Prevention: offline seed checks refuse missing/legacy secret keys and exercise
  the installed SDK's database/Auth admin requests using an intercepted synthetic
  secret key. SQL service_role grants are roles, not legacy API keys; preserve them.

## 2026-12-11 — Hosted default privileges differ from disposable PostgreSQL
- Cause: the local fixture did not reproduce Supabase's independent default
  EXECUTE grants to API roles. Revoking PUBLIC does not revoke a direct anon grant.
- Impact: hosted advisors found 23 anonymously executable SECURITY DEFINER
  functions (including the pre-existing infrastructure event-trigger function).
  No user accounts existed at detection; no data exposure is claimed or observed.
- Correction: additive `20261211175539_hosted_execute_privileges.sql` revokes
  anonymous/public execution, tightens postgres-owned function defaults and
  removes authenticated execution of the optional infrastructure trigger.
- Prevention: disposable migration smoke now starts with independent API-role
  grants and asserts zero anonymous-executable public functions. Hosted SQL and
  three real anonymous REST denials verified the corrective migration.
- Operational lesson: MCP generates remote migration versions. Preserve the
  mapping in `HOSTED_SETUP.md`; reconcile history before any future CLI db push.

## 2026-12-11 — Documentation drift after integration and authorization
- Cause: historical module handoffs and local-handoff status were copied into
  current summaries without dated supersession.
- Impact: docs incorrectly said no Git remote/access and no media implementation.
- Correction: one linked `REMAINING_WORK.md` queue and current access statements;
  keep older handoff evidence, explicitly marked historical.
- Prevention: each change updates domain README/progress; primary reconciles
  checklist/verification/current status at integration. Authorization is distinct
  from runtime configuration and actual hosted acceptance.
- Regression: `npm run validate:docs` checks all 47 master checklist IDs, all
  W01–W22 queue rows, local Markdown links and module packet/handoff presence.
  It also rejects cross-domain internal alias imports except documented public
  server/UI entry points.

## 2026-12-11 — Typed comparator changes must invalidate cached decisions
- Cause: the previous comparator only handled scalar ranges and declared every
  conditional unresolved; empty actual sets could vacuously satisfy set acceptance.
- Impact: richer typed inputs could be incorrectly accepted or silently unusable.
- Correction: validate nonempty sets/finite intervals/calendar dates, distinguish
  containment from requested overlap, keep unknown conditions pending, and advance
  both TS model and SQL use-time guards to `mutual-v3`.
- Prevention: targeted empty/invalid/overlap/hard-boundary assertions plus full
  migration smoke. Never change comparator semantics without model invalidation.

## 2026-12-11 — Reused interest identity and chat reconnect cursors
- Cause: an interest row is reused for a later recommendation, and latest-page
  chat polling cannot recover more than 50 messages missed during disconnection.
- Impact: an ID-only delayed withdrawal could undo a later interest; a latest-page
  merge could silently skip messages.
- Correction: withdrawal verifies recommendation identity under sorted locks;
  independent ascending catch-up drains bounded pages after a read-only cursor.
  Optimistic echoes reconcile only the current actor's UUID.
- Prevention: test both acceptance/withdrawal orderings, stale retries, outsider
  denial and >50-message catch-up. Local SQL ordering is not live contention proof.
- Fixture lesson: include schema-required `scores` in added recommendation fixtures;
  a setup failure is not a failed product invariant or a passing test.

## 2026-12-11 — Local upload allowance exceeded selected host limit
- Cause: local photo validation allowed 5 MiB plus multipart overhead, above
  Vercel's documented default 4.5 MB function request limit.
- Impact: an otherwise valid large photo would be rejected by hosting before the
  application could validate it. No hosted failure was observed.
- Correction: shared UI/server/body constants allow 4 MiB plus 64 KiB overhead;
  no paid or beta large-request feature is enabled.
- Prevention: `check:host-limits` measures a maximum-size multipart request and
  verifies it fits both application and documented host limits.

## 2026-12-11 — Review must include secondary authorization and allocation
- Cause: a comparator model upgrade was enforced on discovery but not the
  existing private-media eligibility helper. Recipient caps initially differed
  between supply and allocation, and counted repeated cards as new reach.
- Impact: old-model cards could authorize images; a checkout estimate could
  count candidates allocation would not deliver.
- Correction: 121600 advances current model to v4, gates media, and shares one
  allocatability predicate between supply/checkout and discovery. Count distinct
  viewers and exclude current pending-interest pairs.
- Prevention: regress formerly eligible v3 media, capped supply, same-viewer
  re-exposure and pending-pair exclusion. Explicit empty accepted sets mean
  rejection; only empty actual answers are unknown. Distance refusal gates.

## 2026-12-11 — Root notice scanning missed embedded complete attribution
- Cause: the inventory originally searched only root LICENSE/COPYING/NOTICE.
- Impact: complete esrecurse/imurmurhash notices embedded in exact installed source/
  README were counted missing.
- Correction: extract those complete texts and retain esbuild's MIT notice from
  the exact npm gitHead. Gap count drops from 14 to 11, not to zero.
- Prevention: reviewed exact-version supplements with source provenance; never
  treat a bare license-name mention or mutable upstream URL as full attribution.

## 2026-12-11 — Consent UI and privacy rights must share domain authority
- Cause: profile controls wrote legacy identity consent while settings wrote the
  research store; active-account guards also blocked suspended users' own rights.
- Impact: conflicting research choices and an unreachable export/withdrawal path.
- Correction: one authoritative research history, actual pack links instead of a
  misleading broad sensitive toggle, and narrow rights-only HTTP/SQL projections
  reachable outside the member layout. Dating guards stay unchanged.
- Prevention: 35 targeted SQL assertions for suspended/outsider/deleted sessions,
  consent delegation and admin-only bounded retention, plus 76 trust regressions.
  Suspended per-pack withdrawal is tracked separately until implemented; do not
  label research withdrawal as all-purpose withdrawal.

## 2026-12-11 — Revalidate after waiting for a deletion lock
- Cause: research withdrawal checked the rights guard before waiting on the
  account row, then wrote without checking whether deletion had won that lock.
- Impact: a delayed withdrawal could recreate consent/history after cleanup.
- Correction: 121700 checks active/suspended/cohort while locking the account;
  121900 follows the same rule for narrowly scoped pack withdrawal.
- Prevention: deterministic guard-to-lock interleaving injection and restricted
  snapshot/raw/evidence/correction purge tests (46 rights assertions). Actual
  two-session provider contention is still a separate hosted gate.

## 2026-12-11 — Typed upgrades need consumer/version integration
- Cause: the seed assumed current questions were all single-choice, and matching
  used the latest kind even for a saved historical categorical answer.
- Impact: richer inputs could break seed or reinterpret categorical bands.
- Correction: seed pins immutable legacy maps/registers all versions; matching
  resolves `valueDefinitionVersion`; mixed kinds without explicit acceptance are
  unknown, not arbitrary similarity. Geographic values use controlled codes
  separately from labels.
- Prevention: actual authored-response → evidence → confirmation → matching smoke,
  mixed-version SQL checks, exact master-key validation and automated documentation
  inventory checks. Restricted permission predicates must also map only to that
  purpose's features; otherwise release validation rejects the content.

## 2026-12-11 — Revoked game projections need client-side ordering fences
- Cause: feature sharing can change without gameplay state_version changing;
  overlapping old/new reads could restore an equal-version personalized snapshot.
- Correction: monotone authorization vectors, request generations and per-game
  high-water marks; keyed game/connection components also isolate local state.
- Prevention: delayed poll/manual/mutation response tests, including sanitized
  revocation arriving before an older authorized response. New SQL goes in
  forward 121800; the original 121200 migration remains byte-identical.

## 2026-12-11 — Offline cache inventory is not an offline navigation pass
- Observation: the first added offline-navigation gate saw a native error page,
  despite public assets being present. A diagnostic and full reruns passed; cause
  was not conclusively reproduced.
- Prevention: await worker readiness, assert the response came from the worker,
  verify neutral content and unchanged cache contents after private navigation.
  Preserve initial failures and scoped rerun evidence; no universal install claim.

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

## 2026-12-11 — Security audit: bounded rate scopes and upload erasure race
- Audit found arbitrary caller-supplied rate scopes could create unbounded counter
  rows. HTTP now uses fixed read/write scopes, and SQL rejects non-allowlisted
  operation scopes and caps the stored count.
- Audit also found an in-flight Storage upload could race verified account erasure.
  Persisted upload intents and deletion barriers are now integrated in migration
  `20261211120800_media_intents.sql`; local ordering/state probes passed. Uncertain
  writes deliberately stay pending, and service-role direct intent writes are
  revoked so the application uses the narrowly scoped state-transition RPCs.
- Static audit found no confirmed Critical/High auth, IDOR, cohort or pre-reveal
  disclosure blocker in inspected source; this is not hosted verification.

## 2026-12-11 — Browser smoke must not require network silence
The production signup document returned HTTP 200, but the initial Playwright
`networkidle` wait timed out amid background framework activity. Use the page load
event, visible semantic content and explicit SW activation/cache assertions instead
of treating total network quiescence as application readiness.

## 2026-12-11 — Qualification must require participation as well as confirmation
Final checklist review found two affirmative confirmations could consume credits
without any recorded reciprocal activity. SQL now requires both participants'
chat contributions or a jointly revealed optional round BEFORE accepting a positive
confirmation. Neither activity alone nor message count alone consumes a credit.
The missing-participation denial is covered by the ledger smoke.

Context-only registry entries also cannot be labelled matching non-negotiables:
the server now rejects that unsupported promise and the editor explains the limit.

## 2026-12-11 — Evaluator pairing must emerge from real preferences
Broad fixture acceptance made A/B compatible but tied them with the entire sample,
so a small curated set did not necessarily surface the intended evaluator pair.
A/B now explicitly declare narrower accepted positions in the same real correction
pipeline. Offline validation checks their actual fit and rank against other authored
fixtures; no recommendation or score is inserted just to force the demo.
