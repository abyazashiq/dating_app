# Initial assessment and paid refinement — owner change 2026-12-14

## Approved requirements before implementation
Owner confirmed five answered questions in each of the eight broad life areas
(macrodomains A–H), approximately 40 answers, not five in every detailed dimension.
This supersedes the earlier 18-prompt progress/early-reflection flow.

1. Free initial assessment: five distinct active, applicable answered prompts per
   area. A prompt counts once in its primary area, not once per inferred feature.
   Skips do not count. Restricted/consent-only questions are not required.
2. Show an eight-area checklist and capped 40-answer progress. Explain remaining
   counts, pause/resume, then recap/review, availability/payment and matches.
3. Do not show incremental recap/summary cards during the initial assessment.
   Show the recap after all eight thresholds, with explicit essential/boundary
   review where still needed. Keep correction/removal/consent withdrawal available.
4. Existing adult, consent, reciprocal eligibility, unresolved hard-boundary and
   honest-supply safeguards remain. Forty arbitrary answers in one area do not
   qualify; count alone never overrides a known hard conflict.
5. Membership activates matching and optional further questions. Paid members can
   continue/refine, then refresh recommendations from the latest profile. More
   answers refine available evidence, not guarantee a better partner or score.
6. Server enforces free/paid question scope; hiding buttons alone is insufficient.
   Existing-answer edits and rights/withdrawal must never require payment.
7. Remove repeated reassuring/non-personality-label/private-answer boilerplate
   from question/recap presentation. Preserve actual privacy enforcement, explicit
   consent controls, legal notices and meaningful error/safety information.
   Do not mutate immutable historical question definitions merely to change copy.
8. Version all matching authorization decisions after readiness changes; test
   discovery/media/notifications/game authorizations, not only the questionnaire.
   Existing seed account histories are not rewritten or deleted.

## Verification and limitations
Implemented selector/progress, deferred recap, presentation-only boilerplate
removal, membership-refinement DTO and server/account-lock SQL gates. Source
migration `20261214042756_initial_assessment_flow.sql` applied as hosted
`20261214044242`; 37 source migrations, current matching authority `mutual-v8`.
Official hosted public-schema types regenerated and exact body equality checked.
Hosted catalog verifies member/anonymous denial of both commit entry points;
only the guarded wrapper is service-executable. Owner snapshot remains invoker-RLS.

Observed local: 40 validated non-restricted answers cover five in every area;
ordinary comparison coverage meets the unchanged matching threshold without
buying extra questions. Essential review still applies. Complete SQL replay,
TS/SQL count parity, fifth-answer idempotent replay, free sixth-answer denial,
paid refinement, revocation/free edit, capped progress and own/anon access pass.
Discovery/credit/privacy/media stale-model checks, communication/notification
replays, games authorization/revocation and rights/public-signup regressions pass.
Browser checks use intercepted synthetic writes: 39 answers defer recap; 40 show
recap/activation; unpaid optional depth hidden, paid optional questions and return
to recap pass. Saved retry/progress/resume/mobile behavior also pass.

Source `df59a9f` deployed as `G9CcEDuyUe9yNCjvnyBrrm5dCiwx`, aliased to
https://common-ground-evaluation.vercel.app. Actual HTTPS browser repeats pass
39/40-answer recap gating, boilerplate absence, eight-area progress, unpaid/paid
optional-depth presentation, return-to-recap, failed-save retry and saved-place
resume at mobile/desktop widths. Writes in these browser cases were intercepted.
Actual owner JWT confirms paid refinement entitlement, owner snapshot/anonymous
denial and eight-area/40-total app DTO; HTTPS read samples 467/303/280 ms.
Independent actual A/B sessions/supply/bilateral recommendations pass on v8 with
cross-user/free/no-supply denials and no connections/reserved/consumed credits.
No claim of a new live 40-answer signup→payment run or full answer-save timing.
No original member answers were rewritten and no live payment was processed. Payments remain
simulated; email delivery is unchanged. Forty answers do not override unresolved
essential positions, hard constraints, supply, membership or safety checks.
