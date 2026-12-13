# Master-to-source completion audit — 2026-12-12

Authority: unchanged `../ReadMeSetupCodebase.md`, especially §§4–16,18,20.
Source audited: `fb9eb52`. This is a status audit, not implementation/deployment
acceptance. `REMAINING_WORK.md` remains the executable W01–W22 queue.

Fixes follow the owner-approved before/after record in `FIX_EXECUTION.md`. F01's
support-contact gap below is now locally fixed and browser-checked; the table
preserves the original audit finding, not a claim that it is still missing.

## Bottom line

**2026-12-13 supersession:** F01–F04 implementation gaps below are now addressed
with integrated source/local checks. Original/additive actual seed completed.
App is deployed at https://common-ground-evaluation.vercel.app and source pushed.
HTTPS A/B supply/discovery, public PWA/offline and disposable declaration/media/
export/deletion checks pass. Full lifecycle, manual install, email delivery,
human review and provenance remain open. Historical findings/snapshots below
retain their audit-time scope; use `FIX_EXECUTION.md` for current evidence.

The application is substantially implemented locally, but **not submission-ready**.
There are actual implementation gaps as well as unperformed provider/browser/
deployment gates. An unchecked master ID does not necessarily mean missing code;
a checked local ID does not establish working hosted behavior.

Compared the master with the checklist, queue, contracts/schema/decisions,
coverage, verification, hosted setup, deployment/submission, reuse notices,
module READMEs and implementation handoffs; checked important claimed gaps
against integrated source rather than repeating historical module blockers.

## Current observed hosted state

The modern publishable/secret configuration and support address are supplied
privately. Secret-key database and Auth admin access passed. Windows private
directory/env ACLs are restricted. No values are in this report.

The actual seed was **interrupted by a tooling/server restart**, not completed.
Its private journal records 28 initialized fixtures. A read-only provider
snapshot during this audit observed:

| Resource | Observed |
|---|---|
| Actual Auth users / app accounts | 28 / 28 |
| Bootstrap memberships | 25 |
| Assessment sessions | 18 |
| Response revision rows | 4,009 |
| Immutable feature / question definitions | 259 / 263 |
| Approved aggregate releases | 0 |
| Connections / messages | 0 / 0 |

Definitions count includes historical versions, not additional feature keys.
Assessment and research integration completion are both unrecorded. The seed lock
remains; a process inspection found no running `node` command for `scripts/seed.ts`.
Before resuming, recheck exclusive ownership/process absence, remove only the
stale seed lock, then resume against the original private journal. Do not reset,
recreate users, rotate passwords or replace fixture data.

31 hosted migrations, 61 RLS-enabled public tables, private Storage and real
anonymous REST permission denials were previously observed (`HOSTED_SETUP.md`).
Those are not a successful complete Auth journey or application deployment.

## A. Actual implementation / conformance gaps

| Gap | Master / IDs | Concrete evidence | Remaining action |
|---|---|---|---|
| Configured support contact is not rendered | §§4.2,14,18; P01,T02 | `app/safety/page.tsx:11` refers users to privacy; `app/(public)/legal/[policy]/page.tsx:14` still says contact must be configured. No application source reads `SUPPORT_EMAIL`. | Read/validate the server-side config and display a usable support contact on safety/privacy/legal/settings destinations; retain an honest missing-config state. Supplying the env value alone did not implement this. |
| Cross-feature accommodation is narrower than required | §9.1; M02 | `src/modules/matching/feasibility.ts:30` handles meeting windows and explicit temporary-distance/reunion arrangements. `comparators.ts:60` allowlists only set/range/calendar overlap. Matching README explicitly records unfinished household/financial/relocation arrangement UI. | Implement bounded, explicitly bilateral household division, financial arrangements, and relocation alternatives. Wire structured declaration/UI to actual evaluation, with unknown/consent/hard-boundary protections and model/cache invalidation. |
| Generated types exist but are not integrated into DB clients | §15; D01,T05,W14 | `src/core/database.generated.ts` exists; no client imports it. `lib/supabase/{client,server,proxy}.ts` and private clients still create unparameterized clients; `src/core/db.ts` casts generic RPC results. | Apply generated table/RPC typing at appropriate repository/client seams while keeping domain validation. Do not call generation alone full type integration. |
| Affected-feature recomputation is not implemented | §8; A08 / engineering conformance | `src/modules/assessment/service.ts:104–105` derives evidence and aggregates the entire touched profile after every command; `src/modules/inference/aggregate.ts:90` visits every touched definition. M02/M03 handoffs acknowledge this. | Implement dependency-aware affected-key recomputation, or explicitly seek acceptance of a measured bounded small-profile deviation. This is not a missing save/correction workflow and is lower priority than correctness/release blockers. |

**Limited but implemented, not an entire missing subsystem:** pair personalization
uses three reviewed ordinary features (`src/modules/games/relations.ts:11`).
Common-ground/complementary/manageable/practical selection, bilateral permissions,
six mechanics and generic fallbacks exist. Broader personalization is not evidence
for exposing more private data and does not justify a speculative all-240 graph.
Current G02 still needs real authenticated/browser verification.

## B. Implemented, but mandatory acceptance is still unobserved

| Acceptance group | IDs | Remaining observed proof |
|---|---|---|
| Real identity and complete free journey | P02,A01 | Actual browser signup/invite/adult/consent, login/logout/session, free onboarding → assessment → reflection → supply → checkout. Seed Auth admin creation is not browser signup/login. |
| Typed assessment and reflection UX | P03,A03,A05–A10 | Mounted typed controls, independent acceptance/importance/flexibility/certainty, save/back/edit/skip/reload, branch correction, pack withdrawal, public preview/publishing and stale-plan review. Pure/SQL assertions exist. |
| First-ten-minute/content quality | §§5.2,7; A04,A10 | Timed human opening/reflection review and cultural/ambiguity/bias review. 244 current questions / 263 versions and coverage are already implemented; do not generate filler to replace review. |
| Actual matching/supply | M01–M06 | Runtime recomputation from completed provider-persisted content; sufficient bilateral A/B recommendations; no-supply/waitlist/no-checkout; current-profile/model/capacity/exposure invalidation. |
| Checkout and credits under real contention | B01–B05,C01,C02 | Genuine persisted demo orders/payments, repeat/concurrent pay grants once, independent interests create one pair/two reservations, qualification consumes once, pause/end/block/expiry/restore/exhausted-credit conversation behavior. Serialized local tests are not concurrent hosted clients. |
| Games/chat/notifications | G01–G05,H01,H02 | Two independent browser sessions; invite/join/decline, hidden answers denied by direct REST, simultaneous reveal/WHY/branches, skip/pause/resume, sharing revocation, persisted chat/retry/reconnect, unread/read/mute. Six mechanics/24 scenes and polling already exist. |
| Media and provider erasure | H02,T04,T05 | Actual private upload/normalization/authorized streaming/deletion, outsider/block denial, real Auth and Storage erasure, interrupted upload/retry barriers, suspended own rights and old-session denial. Do not manufacture cleanup completion from a timeout. |
| Moderation/research/metrics | T01,T03,R01,R02 | Genuine role-guarded moderator actions, consent/history/withdrawal, approved 120-row isolated aggregate release with suppression and actual dashboard/metrics. Aggregate release has not yet been created. |
| Direct authorization and secrets | T05,D03 | Authenticated outsider/free/cross-cohort/staff REST/RPC probes, no browser role/ledger writes, no early game-answer leak, private no-store and final bundle/Git secret scan using the actual modern config. |
| Public HTTPS/PWA | P04,D03,D04 | Real deployed HTTPS manifest/SW/install where supported, neutral offline fallback, no private caching, mobile/desktop/keyboard/reduced-motion/logout. Public localhost checks are not HTTPS acceptance. |

`scripts/smoke-hosted-auth.ts` currently covers only a **subset**: real A/B login,
session reload, actual supply/recommendations, direct profile RLS, free discovery
denial and no-supply. It has not yet been run. Its existence is not completion of
the full journey matrix in `DEPLOYMENT.md`.

## C. Release, operations and documentation still required

1. **D02 / W19:** safely resume and finish the interrupted seed, then validate
   actual logins/readiness, unconnected A/B, fresh/free, no-supply, moderator,
   bootstrap credit lots and approved isolated research release. Preserve journal.
2. **Auth/provider setup / W17:** verify Site URL, exact HTTPS callback/recovery
   redirects, actual confirmation/recovery policy and provider abuse settings.
   Mail-dependent features need observed mail delivery before claims.
3. **Migration operations / W18:** reconcile MCP execution versions against local
   file versions before any future CLI `db push`. Mapping is already recorded;
   do not reapply all migrations or reset.
4. **Advisor follow-up / T05:** review the recorded authenticated-definer and
   performance findings. Intended actor-guarded RPCs and deny-all server tables
   are not automatically vulnerabilities. Do not revoke valid APIs or delete
   unused indexes merely to make a new database's advisors look green.
5. **D01 / W16:** resolve 11 installed-license/notice gaps and copied-source
   provenance for the starter/shadcn snapshots (`THIRD_PARTY_NOTICES.md:7–31`).
   Exact upstream revisions must not be invented.
6. **D04 / W21:** establish permitted no-cost host-plan eligibility, securely set
   production env, push actual reviewed source, deploy and record real revision,
   URL and region. Vercel login and GitHub dry-run were access checks only.
7. **D03–D05 / W20–W22:** run the minimal required hosted/HTTPS journeys, fix real
   failures, update checklist evidence and submission details, deliver selected
   credentials privately. No submission form URL was supplied.
8. **Documentation reconciliation:** current summaries still contain stale claims
   about missing keys, empty hosted DB, unavailable typed controls and old local
   lint/build errors. Historical reports must be clearly scoped, not erased or
   copied into the current blocker list.

Manual bounded privacy/retention operations are a recorded implementation choice
(D013), not a missing automatic scheduler. Operator recovery remains required for
uncertain uploads; never clear them solely by elapsed time.

## Already present — do not rebuild these from historical notes

- All 240 registry keys, eight domains/40 dimensions, 244 current questions, typed
  controls, independent corrections, conflict selection/recaps and private review.
- Public preview plus separate story-publishing consent.
- Pending outgoing interest listing/withdrawal, optimistic UUID chat and bounded
  ascending reconnect catch-up.
- Transactional demo orders, credit ledger, pair lifecycle and game reveal.
- Six mechanics/24 scenes, safe feature personalization and revocation fences.
- Unified research authority, suspended own rights, scoped pack purge, privacy
  retries/retention and durable media intents.
- Hosted schema, generated type snapshot, actual modern key configuration and
  secure private journal directory.

## Not required for this P0 evaluation

Real payment gateways, real identity-verification vendor, public live dating
signup, runtime AI, commercial research sales, native apps, push notifications,
typing/read receipts, chat attachments, more than 24 scenes, microservices,
staging infrastructure or an extensive new test suite. Reliable bounded polling
is explicitly acceptable.

## Recommended execution order

Resume seed safely → wire support contact and finish bounded accommodation rules
→ integrate DB typing / resolve recorded conformance decisions and notices →
run actual authenticated journeys and fix failures → confirm host eligibility
and Auth production config → push/deploy → repeat critical HTTPS/PWA gates →
finalize all master checklist evidence and private submission handoff.
