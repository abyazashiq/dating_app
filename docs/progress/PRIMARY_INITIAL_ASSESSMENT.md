# Initial assessment / paid refinement integration

Owner clarified eight broad areas × five answers. Requirements recorded in
`../INITIAL_ASSESSMENT.md` before implementation. Current task spans assessment
selection/progress, deferred recap, matching readiness and paid optional depth.
Do not deploy UI claiming the new flow before server readiness/access agree.

Implemented initial selector/counts, deferred recap, copy filtering, paid optional
depth, free edits/rights, matching readiness snapshot loading, v8 authorization
and account-lock SQL gates. Root master amended under explicit owner confirmation.
Metadata/immutable question versions are unchanged; display copy is filtered.
Landing/how-it-works/FAQ/pricing now describe the same 40→recap→activation→matches
flow and no longer repeat historical invitation requirements.

Migration source 20261214042756 applied as hosted 20261214044242; official types
exactly match hosted generation. Hosted grants verified, no new advisor findings:
existing leaked-password setting, 21 RLS initplan and 64 reviewed definer warnings
remain. All security/performance/health checks completed.

Pure 40-answer fixture/ordinary score coverage and 40 actual disposable SQL commits
pass, including quota/replay/paid/revoked/free-edit/count parity. 37-migration full
DB/public-signup and communication replay, games/notification/media authority,
typed matching, content/readiness flow and 46 rights assertions pass. Browser
intercepted 39/40/free/paid/refine/recap transitions and mobile saved-progress/
retry/resume pass; no real member answers or payment changed.
Final lint/content/docs/host gates, production build then sequential typecheck and
local production browser repeat pass. Actual owner RPC confirms paid refinement
entitlement and the app's 40-total/eight-area DTO; real local read samples
450/403/357 ms. Deployment/HTTPS evidence pending. See ../INITIAL_ASSESSMENT.md.
