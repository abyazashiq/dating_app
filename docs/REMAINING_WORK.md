# Completion queue — master-traceable, evidence-based

Authority: unchanged `../ReadMeSetupCodebase.md`. Updated 2026-12-12.
Current migration inventory: 33 versioned SQL files.
This is the current queue; `progress/` preserves historical handoffs.
`FEATURE_CHECKLIST.md` retains all 47 master acceptance IDs. A local pass is not a
hosted pass. No task below is accepted merely because an agent is assigned.

## Baseline and status

Baseline `e9599e8`: integrated local implementation, 20 migrations; historical gates
in `VERIFICATION.md`. Vercel authentication, project-scoped Supabase access and a
GitHub dry-run push were observed. Hosted schema/types and anonymous REST denials
are now observed in `HOSTED_SETUP.md`. Complete runtime configuration, Auth seed,
actual push and HTTPS walkthrough remain separate, unverified gates.
Latest source/status reconciliation: `COMPLETION_AUDIT.md`. Modern runtime keys
and support email are now supplied. F01 now renders validated request-time support
contact, checked in a production-localhost browser. The interrupted seed has
resumed, not yet completed. Before/after evidence is in `FIX_EXECUTION.md`.
Repository: https://github.com/abyazashiq/dating_app (remote configured; pushed
revision not verified). Supabase project: `zmiblgenvquuyvowkruc`.

Statuses: **open**, **implementing**, **local evidence**, **hosted pending**,
**owner/provider dependency**, **accepted**. Only observed results move a task.
Do not derive a completion percentage from the checklist's local checkmarks.

## Work packages

| Task | Owner / status | Master / checklist | Scope and acceptance | Dependencies |
|---|---|---|---|---|
| W01 Documentation reconciliation | Primary / local evidence | §§17,20; D01–D05 | Linked queue/current evidence, preserved history and all 47 IDs; inventory/link/module gates pass | None |
| W02 Typed contracts/versioning | Assessment + primary / local evidence | §§3.4,6.2,7–8,15–16; A03,A07,A08 | Typed contracts integrated from `1e820e9`; version-aware seed/matching; current inventory in coverage report | W01 |
| W03 Typed elicitation | Assessment / local evidence, browser pending | §§4,6–7; A03–A07,P03 | Set/range/date/ranking/spectrum/conditional and controlled geographic codes; pure/SQL checks pass, mounted browser pending | W02 |
| W04 Adaptive selection/recaps | Assessment / local evidence, usability pending | §§5.2,7; A05,A06,A10 | Conflict followups/topic budget/microcopy/recap integrated; actual opening time not measured | W02,W03 |
| W05 Reflection/publishing | Inference + primary / local evidence, browser pending | §§4.2,6.2,8; A07–A10,T04 | Preview/separate publication, typed aggregation, stale-plan review/private reset integrated; actual member UI acceptance pending | W02–W04 |
| W06 Typed compatibility | Primary / partial, local evidence | §9.1; M01–M03 | Typed/versioned comparisons and real bounded reunion/schedules pass; broader household/financial/relocation alternatives remain open | W02,W03 |
| W07 Supply/invalidation | Primary / local evidence, provider pending | §§3.2,9,15; M01,M03–M06,B03 | Shared supply/allocation exposure predicate, stale model/profile/capacity/payment checks; hosted actual-content supply not observed | W05,W06 |
| W08 Pending interests | Connections / local evidence, hosted pending | §§4.2,9.3,11; M06,C01,C02 | Private outgoing listing/withdrawal, both ordering schedules and ledger guards pass on two full 30-migration replays | W02 |
| W09 Pair relation graph | Primary/games / local evidence, browser pending | §§8,12; G01–G05 | Three-feature graph with reviewed sets, bilateral sharing, RPC/REST revocation and client auth-vector/generation fences; no broad private-feature personalization | W05,W06 |
| W10 Chat/notifications | Chat / local evidence, hosted pending | §§4.2,11,13; H01,H02 | Optimistic/retry and >50 cursor catch-up integrated from `0e8ccda`; pure/SQL agent tests passed; browser/provider gate pending | Stable connection contracts |
| W11 Consent authority | Identity/trust/research / local evidence | §§5,7,14; T03,T04,R01 | One research authority/history, retired broad sensitive toggle; 35 integrated rights assertions pass | W02 |
| W12 Restricted-account rights | Trust/core / local evidence, provider pending | §§5,14–16; T03–T05 | Suspended export/research and pack withdrawal/delete/status; locked consent and scoped purge checked; no dating access restored | W11 |
| W13 Operations/recovery | Trust/primary / local evidence, provider pending | §§10,14–15,18; B04,C02,T04,T05 | Admin bounded deletion retry/manual retention UI; uncertain uploads never auto-expire. Actual provider retries unverified | W12,W17 |
| W14 Public seams/DB types | Primary / partial | §§3,15–17; D01,T05 | Public import validator/client split pass; official hosted types generated but not imported by DB clients; integrate generated repository/client typing | W02,W18 |
| W15 Authenticated UX | Domain/UI/primary / partial | §§4–8,18.1; P02–P04 | Public production browser 320/390/1440/offline/API checks pass; authenticated mounted controls and timed human review pending | Domain implementations,W19 |
| W16 Provenance/notices | Primary / partial | §§0.1,2,18; D01 | Three gaps resolved via pinned/embedded full notices; 11 remain plus copied-source revision provenance | Final source/lock |
| W17 Owner/provider setup | Primary + owner / partial | §§14,18; T02,D02–D05 | Modern keys/support supplied, validated support contact rendered/browser-checked; actual secret DB/Auth preflight and private ACLs passed. Verify host-plan suitability and precise Auth redirects/mail policy | None |
| W18 Hosted schema/types | Primary / hosted evidence, follow-up pending | §§15,18; T05,D02 | 31 migrations applied; 61 public tables all RLS; private bucket; official types and anonymous REST denials observed. History reconciliation and advisor review remain in HOSTED_SETUP.md | Local gates,W17 |
| W19 Actual evaluator seed | Primary / interrupted, partial hosted evidence | §18; D02,M04,M06,R01 | 28 actual Auth/app accounts, 25 bootstrap memberships; 18 assessment sessions / 4,009 response revisions at audit snapshot. Seed interrupted by restart; assessment/research completion unrecorded, aggregate releases 0. Resume original journal safely | W18 |
| W20 Provider journeys/races | Primary / open | §18.1; D03 and operational IDs | Two browsers + outsider, actual supply/pay/match/reveal/chat/qualification/export/delete/media/direct REST; inspect ledger results | W19 |
| W21 Push/deployment | Primary / open | §§17–18; D01–D04 | Final install/content/lint/type/build/security gates, reviewed commit/push, real authorized HTTPS deployment | W14–W20 |
| W22 Hosted acceptance/handoff | Primary / open | §§4.3,18.1,20–22; D03–D05 | Repeat critical journeys, actual PWA/no-private-cache checks, verified revision/URLs and private credentials | W21 |

## Provider-backed acceptance matrix

- Invite/adult/consent, login/logout/session; confirmation/recovery only if observed.
- Fresh profile → assessment → edit/resume → reflection/correction/preview → supply →
  demo receipt → discovery; no-supply waitlist and checkout denial.
- Independent A/B interest, withdraw/race, mutual connection; exactly two reservations.
- All six mechanics available; independent answers, no REST pre-reveal leak, mutual
  reveal, optional WHY, deeper permissions, skip/pause/advance and device resume.
- Chat history/pending/retry/dedup/catch-up, notifications/mute/read and stale links.
- Participation plus bilateral qualification, exactly-once consume, close/block/
  expiry/restoration/focus and chat with exhausted credits.
- Real concurrent pay/interest/capacity requests; verify stored state, not just HTTP.
- Free/outsider/cross-cohort/staff direct REST/RPC denial; no ledger/role writes.
- Reports/audited moderation, research consent consistency/suppression, actual metrics.
- Disposable export/deletion with real Storage/Auth, suspended rights, safe retries,
  upload-intent failure barriers and stale-session denial.
- Actual HTTPS install/SW/offline, no private caches, mobile/desktop/keyboard/logout.

## Documentation and mistake-prevention rule

Each implementation commit updates its domain README and owner progress report.
Primary integrates shared contracts/schema/checklist/verification/lessons. Record
cause → impact → fix → regression/prevention for demonstrated mistakes, not invented
incidents. Keep old command evidence dated; label superseded blockers explicitly.
Never update the master to conceal an implementation gap.

Current known documentation errors: old no-remote/access statements, chat README's
missing-media claim, and old pre-integration lint/build/adapter failures. They are
historical, not reasons to redo completed work. Actual runtime/deployment remains
unverified until W18–W22.

## Exclusions

OAuth, push, presence/read receipts, chat attachments, >24 scenes, >243 questions,
runtime AI, a separate staging/test program, real payment/ID verification and
commercial research are not required fixes. Reliable polling is valid P0.
Do not replace missing mandatory functionality with a P2 roadmap.
