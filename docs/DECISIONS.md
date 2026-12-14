# Decisions

## D018 — Public registration independent of simulated payment (2026-12-14)
Owner amended AGENTS and master registration policy (`59694a0`). Invitation
history is retained, but neither UI nor signup trigger consumes/requires a code.
Email/DOB/adult/current consent remain mandatory. Pending-email accounts cannot
use active-only member RLS/RPCs; trusted confirmation activates pending only,
never restores moderation/deletion. Server independently checks verified email.
Keep server-owned roles/cohorts, simulation-only payment and existing data.
Advance cached-decision authority to v7 for authorization changes. Actual SMTP/
inbox delivery remains separately observable, not proven by generated links.

## D017 — Quiet, truthful membership activation copy (2026-12-13)
Use normal “Checkout” / “Activate membership” wording and compact no-charge text,
not repeated bold demo headings or a payment button implying an actual charge.
Saved activation records do not guarantee a historical membership remains active.
Provider remains simulation-only; no gateway/card inputs/auth policy change.
Account-entry headings are neutral while required signup attestations retain the
truth about the current fictional network. Public registration requires a separate
change to controlling evaluation-only/invite-gated rules, not cosmetic removal.

## D015 — Bounded private arrangements and model v5 (2026-12-12)
Use separately explicit, versioned own declarations for household division,
financial arrangements and relocation alternatives. Unknown/none/bilateral
overlap stay distinct; never infer consent from flexibility or override hard
boundaries. Household/financial alternatives do not boost fit. Shared moving
windows may establish a possible relocation arrangement while current city and
hard constraints remain enforced. Private alternatives never personalize public
stories, games, notifications or research. Advance SQL/default/cache/media
authority to `mutual-v5`; old decision rows are retained but unusable.

## D016 — Incremental inference metadata (2026-12-12)
After changed-response/graph/correction/consent analysis, regenerate evidence only
for changed active responses and aggregate only affected feature keys. Preserve
unrelated state content/last-content-change timestamps, while every stored state's
`version` continues to identify the enclosing current profile revision. Owner-only
paginated evidence reads are revision-fenced; SQL still atomically replaces the
full merged arrays. Full derivation remains an independent test oracle. More
read round trips are accepted to avoid reconstructing evidence from lossy states.

## D014 — Modern Supabase API keys (2026-12-11)
Owner explicitly requested publishable/secret API keys instead of deprecated
JWT-based anon/service_role keys. Public clients retain
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`); private clients and
the owner-only seed now require `SUPABASE_SECRET_KEY` (`sb_secret_…`), with no
legacy fallback. This supersedes the master environment example's legacy key
name without editing the controlling specification. SQL role `service_role`
remains correct: modern secret keys map to that role and still bypass RLS.
No keys are rotated/deactivated by this source change. Official guidance:
https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys.

## D009 — Completion wave and access supersession (2026-12-11)
The owner authorized implementation after the completion audit. D003/D007 record
the original unavailable-access/local-handoff decision, not current account access.
Vercel and Supabase authentication and GitHub dry-run access are observed. This
does not establish runtime setup, migrations, seed, push or hosted acceptance.
Use `REMAINING_WORK.md` for current work; keep historical command evidence intact.

## D010 — Private outgoing interests, independent discovery (2026-12-11)
List the sender's own pending/stale/expired/withdrawn interests; do not introduce an
incoming admirer feed. Both members must independently choose a current eligible
recommendation. Withdrawal checks recommendation identity as well as pair interest
identity so delayed retries cannot undo a newer interest.

## D011 — Separate story publication from matching shareability (2026-12-11)
Own preview and paid discovery use one fixed safe statement projection. Explicit
profile publishing is off by default in addition to position-level shareability/
confirmation; private evidence, acceptance and restricted topics never publish.
Profile version increments on publication/revocation, invalidating stale cards.

## D012 — Typed content keeps historical meanings (2026-12-11)
Current inventory lives in `FEATURE_COVERAGE.md` and is checked against exports.
Published v1 categorical questions and metadata v2 remain readable; nineteen
selected features have metadata v3 and structured v2 questions. A new ranking
moment stores order without inferring importance. `valueDefinitionVersion`, not
the global profile revision, selects comparator meaning. Legacy seed is pinned to
old definitions but registers all versions. Current model is `mutual-v4`.

## D013 — Rights withdrawal is narrower than dating writes (2026-12-11)
Suspended own export/research/pack withdrawal/deletion/status use explicit rights
guards. Normal assessment commits stay active-only. Topic withdrawal deletes only
published permission-scoped data, advances revisions and invalidates cached use.
Both consent and topic mutation revalidate status after taking the shared account
lock, preventing writes after deletion wins. Retention remains bounded manual
operator action; no automatic scheduling/erasure guarantee is invented.

## D001 — Preserve supplied master (2026-12-11)
Keep `ReadMeSetupCodebase.md` as authority rather than duplicate/rename its contents.
Linked work packets and evidence documents prevent diverging copies.

## D002 — Isolated parallel implementation
Use installed OpenCode v2.5.1 subagent tooling and Git worktrees. Limit initial
implementation concurrency to four. Primary reviews and integrates commits.

## D003 — Deployment truth
No external account authorization detected yet. Continue local implementation;
request authorized Supabase/GitHub/host setup, never invent deployed URLs.

## D004 — Stable Webpack build on Windows worktrees
Next's default Turbopack rejects the shared dependency junction used in isolated
worktrees. Use supported `next dev --webpack` / `next build --webpack` rather than
experimental toolchain changes or multiple costly dependency copies.

## D005 — Assessment representation and current limits
The registry contains all 240 keys across eight macrodomains and 40 dimensions,
with 243 original prompts and explicit independent preference controls. The current
elicitation chiefly records controlled categorical bands plus scenario/tradeoff
choices. Exact geographic sets, date intervals and richer ranking/multi-select
renderers are not complete. Do not mark those parts of P0 fully accepted or describe
the categorical bands as validated psychological measurements.

## D006 — Privacy before optimistic erasure
Persist upload intent before image processing/Storage I/O. Deletion cannot issue a
storage/Auth completion receipt while a writer is in flight or uncertain. A crashed
or uncertain upload can block erasure until operator-verified quiescence and cleanup;
no timeout is treated as proof that a provider stopped writing. There is no public
commercial launch or pre-intent rollout to drain in this new local build.

## D007 — Local handoff selected
After source integration and local checks, the owner selected **Local handoff first**.
Hosted migrations/Auth/Storage seed, repository push, HTTPS deployment and the
authenticated two-browser production walkthrough remain pending authorized access.

## D008 — Mutual scoring v2: do not penalize unequal optional coverage
Completing more optional chapters must not turn the counterpart's unknown answers
into zero fit. Fit now normalizes comparable known dimensions only; ordinary
features alone receive conservative default importance. Personal features require
explicit acceptance/importance; restricted data never receives a rank score.
Confirmed hard unknowns still require clarification and hard conflicts still gate.
Coverage is a separate provisional core-breadth heuristic (two comparable features
per domain, five-domain target) reduced by unresolved explicitly high-priority gaps.
It is neither all-240-key completion nor probability/psychological accuracy.
The cache and recommendation snapshots record `mutual-v2`; SQL rejects other models.

## 2026-12-14 — Cache public selection work; batch private snapshot reads
Profile/assessment UX follow-up caches immutable question lookup tables and
memoizes selection only within the current workspace snapshot. Do not cache
private answers, consent or derived states across requests.
`read_own_assessment_snapshot()` uses one STABLE SECURITY INVOKER SQL statement
under existing owner RLS/MVCC, replacing multi-round-trip read fences. It takes no
owner parameter, has no anonymous execute and aggregates all evidence/states
without the Data API page cap. Transport still excludes evidence and is no-store.
Answers still await the unchanged transactional/idempotent commit before advance;
do not defer a batch of unsaved answers or claim local selector timing as live
save timing. This reduces network round trips without adding stale-cache or
unsaved-navigation loss semantics.

## 2026-12-14 — Pin functions alongside the existing Supabase region
Supabase Auth/Postgres logs report `ap-south-1`. Set the single Vercel function
region to `bom1` (Mumbai) in `vercel.json` to avoid transcontinental round trips.
This is one region on the existing Hobby plan, not a paid upgrade, replicated
database, or availability/failover guarantee. Static assets remain CDN-served.

## 2026-12-14 — Eight-area initial assessment and paid optional refinement
Owner explicitly chose five answered prompts per broad macroarea A–H, not five
per detailed dimension. Count actual active answer IDs once in their primary
area; skips and restricted/consent-only questions do not count. Keep essential
review and hard/reciprocal eligibility independent of this initial count.
Recap starts after the full initial threshold. Activated non-revoked members can
add optional questions; prior-answer editing/removal and consent rights remain
free. Both service and account-lock SQL enforce the depth boundary, and matching
readiness checks actual snapshots. Advance authorization to `mutual-v8`; retain
immutable old question metadata while removing boilerplate in presentation.
