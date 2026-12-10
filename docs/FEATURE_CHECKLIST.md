# Feature checklist — observed evidence only

Authority: master §20. An unchecked item may have implementation in progress;
it is not accepted until the corresponding functional checks are observed.
Module handoffs: `progress/Mxx.md`. Deployment/remote checks remain blocked on access.

## Product, UX, PWA
- [ ] P01 Original product and coherent intentional-dating landing, how it works, pricing, FAQ, safety, legal; no clone or fake success claims.
- [ ] P02 Free auth, self-discovery, reflection before activation; paid-gated real network.
- [ ] P03 Mobile-first card UI with responsive desktop, consistent design tokens, keyboard and reduced-motion support, loading/empty/error/offline states.
- [ ] P04 PWA manifest, icons, standalone, install path, HTTPS service worker, generic offline fallback and no private caching.
- [ ] P05 No infinite swipes, boost, auto-renew, fake likes or popularity leaderboard; original assets and brand config.

## Identity, assessment, model
- [ ] A01 Real persisted auth, session, logout, adult eligibility, invite-only evaluation cohort; explicit fictional labels.
- [ ] A02 Basic user profile, explicit mutual dating preferences, region, relationship intention and non-negotiables; public/private separation.
- [ ] A03 Full 8-domain, 40-dimension, 240-key typed registry with purpose/sensitivity/comparator metadata.
- [ ] A04 At least 120 distinct original scenario/direct questions across all chapters, every scoreable/gating feature has elicitation path, coverage report.
- [ ] A05 Adaptive graph actually branches, answers provide multi-feature evidence where appropriate, next selection based on gaps; quick formats and square cards.
- [ ] A06 Save/resume/back/edit/skip/not sure, versioned answers, invalidated branches recompute, no long mandatory written answers.
- [ ] A07 Separate position, importance, own flexibility, partner acceptance, certainty, context/timeline, evidence strength, explicit boundaries.
- [ ] A08 Evidence aggregation handles unknown/conflict/typed categories and user correction precedence; no forced label or sensitive proxy inference.
- [ ] A09 User-facing private neutral reflection with own evidence, confirm/correct/remove and optional clarification, editable sharing controls.
- [ ] A10 Optional chapters recommended based on information gaps; more responses improve evidence, not guaranteed scores; first useful reflection in short onboarding.

## Matching and monetization
- [ ] M01 Hard reciprocal eligibility, explicit boundaries, block/suspension/cohort and activity/capacity enforcement.
- [ ] M02 Mutual directional scoring, feature comparators, confidence/coverage separation, contextual interaction rules and practical feasibility.
- [ ] M03 Explainable safe reason cards, unknowns and topics, no private information leakage or false accuracy.
- [ ] M04 Honest prepayment regional supply bin from genuinely eligible activated candidates; no free/inactive/unavailable counts; no payment when insufficient supply.
- [ ] M05 Waiting list and recheck before activation, clear no implied interest language, no curiosity paywall.
- [ ] M06 Curated 3–5 candidate hybrid batch, user interest/pass, independent reciprocal consent, bounded fairness/exposure, no infinite feed.
- [ ] B01 One-time plan persisted and versioned, no subscription, default ₹599/5 qualified intros (configurable).
- [ ] B02 Dedicated simulated payment page with clear click-to-pay button, no actual gateway/credentials, real order and demo payment record.
- [ ] B03 Server-side price, owner eligibility, transaction and idempotent grant; repeat click/refresh no duplicate entitlement.
- [ ] B04 Transactional credit ledger, atomic pair reservation, release/consume/restore, nonnegative balances, protection from fraud/inactivity.
- [ ] B05 Independent qualified intro confirmation, no mandatory game, free existing chat after credits exhausted; transparent simulated refund/credit terms.

## Connection, personalized games and chat
- [ ] C01 Mutual interest creates exactly one persisted connection and two reservations with active capacity limit.
- [ ] C02 User can close/pause/focus/resume/exit without forced engagement; inactivity unknown; explicit outcome feedback.
- [ ] G01 Six working reusable mechanics, >=24 original scene templates, pair-specific selection and variation across matches.
- [ ] G02 Common ground/complementarity/manageable difference topics; both consent to sensitive/deeper topics; no private inference disclosure.
- [ ] G03 Actual game invitation, decline/skip, asynchronous state, independent answers, transactional simultaneous reveal; no early answer leak.
- [ ] G04 Branches based on both choices, optional WHY explanation and followup; transitions to natural chat; no agreement points or pressure.
- [ ] G05 Activities and Discoveries tabs with persisted mutually shared data, no automatic individual profile changes.
- [ ] H01 Real messages persisted, authorized participants, pagination, retry/deduplication, realtime or reliable polling, cross-device refresh.
- [ ] H02 Real in-app notifications, scoped media, no sensitive content in notification payloads, no private cache.

## Trust, privacy, business, deployment
- [ ] T01 Real block/report and moderation queue with authorized, audited actions; block stops discovery/send/game immediately.
- [ ] T02 Adult attestation and clear verification limits, safe meeting guidance, support, evaluation isolation and no real payment.
- [ ] T03 Required/versioned consent, optional sensitive packs, separate opt-in research, withdraw without service penalty.
- [ ] T04 User correction/export/deletion actual workflows, retention and minimal audit; no private chat research export.
- [ ] T05 RLS and server authorization, secrets server-only, request validation, rate limits, safe storage, no cross-account/cohort leaks.
- [ ] R01 Safe aggregate-only synthetic research dashboard, minimum group/complement, suppression, no raw data export or recruiter sharing.
- [ ] R02 Honest success metrics, separate unknown/dissatisfied exits, acquisition/one-time pricing/research rationale documented.
- [ ] D01 Modular source, generated work packets and actual subagent handoff reports; original content and reuse license register.
- [ ] D02 Versioned migrations, idempotent fictional seed, evaluator accounts with both sides and no-supply case; credentials private.
- [ ] D03 Minimal build and live smoke gates passed; no standalone staging or excessive test phase.
- [ ] D04 Real public HTTPS deployed evaluation URL and PWA, actual source pushed to GitHub, README run instructions.
- [ ] D05 Submission-ready details including URLs, login instructions, feature evidence, assumptions, limitations and original brief alignment; no fabricated form or deployment.

## Evidence so far
2026-12-11, primary integrated M01/M11:
- `npm run build`: passed (Webpack production, public/member/API routes).
- `npm run lint`: passed after starter configuration corrections.
- `npm run typecheck`: passed.
- `npm run smoke:scoring`: passed typed fit/unknown/boundary/privacy assertions.
- SQL, hosted RLS/Auth, two-session browser, HTTPS install and deployment: not yet verified.
These local gates do not complete D03 or establish full product acceptance.
