# Deployment and verification

## Latest initial assessment / paid refinement — 2026-12-14
Source `df59a9f`, deployment `G9CcEDuyUe9yNCjvnyBrrm5dCiwx`, aliased to
https://common-ground-evaluation.vercel.app. Current source/hosted schema has 37
migrations and matching authority `mutual-v8`. Five active answered questions per
area A–H unlock the recap; essential review/supply/activation still apply.
Paid optional refinement is enforced in service and account-lock SQL; prior
edits/rights remain free. Repetitive question/recap boilerplate is removed from
presentation without mutating immutable historical definitions.
HTTPS intercepted 39/40-answer recap/free/paid/refinement and saved-progress
tests pass at mobile/desktop widths. Actual paid owner snapshot/grants/DTO reads
and independent original A/B matching/supply/denials pass on v8, with no credit
usage or original member answer changes. Details/limits: `INITIAL_ASSESSMENT.md`.

## Assessment progress bar — 2026-12-14
Source `bef4a78`, deployment `4a1AvLUtM8mBPRuE65JZrQ17nJ1g`, aliased to
https://common-ground-evaluation.vercel.app. Sticky top navigation progress shows
saved opening/chapter exploration separately from loading/saving activity and
matching readiness. HTTPS 320/390/1280, failed/in-flight no-advance, confirmed
retry, reload/resume and sticky checks pass using intercepted writes only.
Actual authenticated read/no-store and anonymous denial pass; no real answers
changed. See `progress/PRIMARY_ASSESSMENT_PROGRESS.md`.

## Latest assessment performance rollout — 2026-12-14
Combined source `4718de5`, deployment `2CW1qjirq9by3CgiuJGKAdFa3dBN`,
Ready and aliased to https://common-ground-evaluation.vercel.app.
`vercel inspect` confirms function artifacts in `bom1` alongside the observed
Supabase `ap-south-1` region. Build location was iad1, not the runtime location.
Additive owner-RLS snapshot migration is applied (36 total); private answers are
not shared-cached. Actual HTTPS authenticated assessment reads measured
508/579/325 ms, versus 3933/3839/4101 ms before region pinning; these are read
samples, not full answer-write measurements or guaranteed latency.
HTTPS profile sliders/buttons at 320/390/1280, owner/anonymous snapshot checks,
intercepted assessment failure/retry/advance and original A/B authorization/supply
checks pass. No original preferences/answers or credit balances changed.
Full scope: `progress/PRIMARY_PROFILE_ASSESSMENT.md`.

## Profile controls and assessment work — 2026-12-14
Source `b406a42`, deployment `DWdpPWrYwZbu1e7BVZPV2ZZsuPM4`,
Hobby/Node24/iad1, aliased to https://common-ground-evaluation.vercel.app.
Age sliders, selected preference tiles, stronger actions, assessment loading/
saving feedback, cached public selection work and fewer parallelized private
reads deployed. HTTPS 320/390/1280 profile controls and intercepted assessment
retry/confirmed-advance pass, alongside actual login/read-only assessment GET.
No real answers/profile preferences changed. Local selector CPU timings are not
live per-answer timings; see `progress/PRIMARY_PROFILE_ASSESSMENT.md` for the
remaining observed live read latency and exact verification scope.

## Signup error feedback — 2026-12-14
Source `3f91e99` deployed as `37e15PgrYTF16U1MX39JRiqMBz4U`,
Hobby/Node24/las1, aliased to https://common-ground-evaluation.vercel.app.
Actual redacted Auth logs showed rejected addresses then email-send quota.
Deployed safe distinct feedback, duplicate-submit protection and elapsed-time
manual retry pause. HTTPS intercepted 400/429 regressions passed without sending
new real email. This does not change/reset the upstream quota or establish SMTP
readiness for arbitrary public recipients. See PUBLIC_SIGNUP.md.

## Latest public registration — 2026-12-14

Source `1e5c234`, deployment `7riSH5Td7HQwL9MRFfdUvbrTHFw8`, successfully
built on Hobby/Node24/iad1 and aliased to
https://common-ground-evaluation.vercel.app.
Invitation UI/metadata/backend consumption removed; email verification required.
35 migrations applied, current authority v7; production signup flag true,
real-payment flags unchanged. HTTPS no-invite UI and original A/B smoke pass.
Actual Auth signup-hook/verification probe passed with disposable identity erased;
confirmation inbox delivery was not tested. See `PUBLIC_SIGNUP.md`.

## Latest account UX polish — 2026-12-13

Source `b4ff6c8`, deployment `DJqc7UriLuBFRUr9uNdBFqD2n5Fd`, successfully
built on Hobby/Node24/iad1 and aliased to
https://common-ground-evaluation.vercel.app.
HTTPS 320/390/1280 checks passed local password strength/show-hide/mismatch,
direct-year DOB/calendar feedback/required labels/legal links/no overflow;
real existing member login/read-only profile still passes.
Checkout wording/receipt was checked with deliberately mocked order responses,
not new provider payment mutations. No signup/auth policy/data deletion changes.
See `AUTH_UX_IMPROVEMENTS.md` for exact scope and unchanged invite limitation.

## Live game-adapter correction — 2026-12-13

Source `5e75452` deployed successfully as `5yhZ1iMThtZqqnHMSHSPw5YJcAUJ`,
Node24/Hobby, build region `las1`, aliased to
https://common-ground-evaluation.vercel.app. It fixes game mutation HTTP500 caused
by reading the original drained request instead of the bounded guarded request.
Production build and post-deploy public mobile/desktop/dark/SW/offline checks
passed. Actual lifecycle resumed from existing payment/connection checkpoints;
result remains in `LIVE_FLOW_CHECKS.md`, not assumed from deployment success.

## Current supersession — 2026-12-13

Original and additive actual seed completed; independent real A/B browser login,
sufficient supply and reciprocal discovery pass against hosted Auth/database on
localhost. Free/no-supply/cross-user profile denials also pass. A/B remain
unconnected with no reserved/consumed credits. Full live table below remains
incomplete; these checks are not full lifecycle acceptance.

Owner confirmed personal unpaid demo use. Vercel API verifies Hobby and
data-sharing consent refused after owner's dashboard change. Project
`common-ground-evaluation` exists, linked to the authorized repository; assigned
domain is `https://common-ground-evaluation.vercel.app`, **now deployed**.
Production modern keys and demo/evaluation flags configured privately. Project
Node version is 24.x. Upload boundary excludes env/private/worktree artifacts.
Owner attests production Supabase Site URL and exact normal/recovery callbacks
saved; actual confirmation/recovery email delivery remains unverified.
Deployment `8JH3Z7iUVfvcaLbiQ8GChiCr1fhX` built source `4f87560` on Node24 in
iad1 and aliased successfully. HTTPS A/B Auth/supply/discovery/denials and public
320/390/1440 browser/SW/offline/no-private-cache checks pass. No full lifecycle
acceptance or manual PWA install claimed. Actual authorized
`git push origin master` succeeded through `4cbab3d` (including all application
fixes and deployment evidence). CLI deployment above was built from `4f87560`;
do not conflate a later Git-triggered build with that observed deployment.
Historical notes below remain
for provenance and are superseded where this paragraph states newer evidence.

Continued HTTPS one-shot disposable check passed mounted declaration save/reload,
same-revision race, populated owner/outsider REST isolation, actual image
normalization/private Storage/outsider denial, own export and password-reauthenticated
erasure. Both newly created identities were deleted through the app; Auth/Storage
absence and stale denial independently verified. Original A/B state retained.
The private smoke journal blocks automatic replay/recreation.
Detailed scope/limitations: `VERIFICATION.md`.

## Observed status (primary local handoff, 2026-12-11)

- Integrated source: `D:\Link_from_C\dating_app`, branch `master`; agent worktrees
  and actual handoffs are preserved.
- Historical local handoff is followed by authorized Vercel login, project-scoped
  Supabase access and GitHub dry-run push to `abyazashiq/dating_app`. Runtime
   keys and support env are now supplied privately; production configuration
   remains unverified.
- Local preview command: `npm run build` / `npm run start`; normally
  `http://127.0.0.1:3000`. Do not assume a preview process is running. It is not a
  public deployment.
- Hosted schema provisioning is now observed; see `HOSTED_SETUP.md` for migration
  history and authorization evidence. Actual Auth seed partially ran, then was
  interrupted; completion and browser login remain unverified. No hosting
  deployment, GitHub push or HTTPS journey was performed. Repository remote:
  https://github.com/abyazashiq/dating_app; actual pushed revision remains unverified.
  Vercel selected; plan suitability and application URL remain unverified.
- Current local evidence/remaining scope: `VERIFICATION.md` and `FEATURE_CHECKLIST.md`.
  Historical module reports may mention blockers already fixed by integration.
- Deployment revision, host, region, provider tier/terms check: **not available**.

This is a runbook, not deployment evidence. The primary/owner must replace the
unobserved entries with actual command, timestamp, revision and redacted result.
Current implementation/deployment dependencies: `REMAINING_WORK.md` W17–W22.

Host compatibility check (official docs read 2026-12-11): Vercel's default function
request body is 4.5 MB; the 20 MiB option needs a Pro/Enterprise 4 GB beta opt-in.
The app therefore caps profile files at 4 MiB plus 64 KiB multipart overhead,
shared across UI/handler/normalizer. No paid feature is required or enabled.
Run `npm run check:host-limits`. This is a local size check, not hosted upload proof.
Reference: https://vercel.com/docs/functions/limitations#request-body-size.

## Owner-authorized launch procedure

1. Source integration is complete for this local handoff. Finish remaining P0 scope
   in the checklist before calling the submission complete. Review RLS, trigger
   metadata, grants, RPC search paths, credit/reveal invariants and cohort fences.
2. Choose an authorized host without paid resources. Check current free-plan terms
   for this hiring evaluation; do not assume Vercel Hobby permits it. Node 24
   with `npm run build` / `npm run start` is the baseline; OpenNext/Cloudflare
   requires separate compatibility verification, not an installed adapter claim.
3. Configure `.env.example` variables securely on host/Supabase. Evaluation/demo
   flags remain enforced. Validate the service role is server-only, actual support
   contact exists, job secret is random and never public. Use modern
   `SUPABASE_SECRET_KEY` (`sb_secret_…`) privately and
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`) publicly; SQL
   service_role grants still apply to the modern secret key. Never include secrets
   or seed credentials in build output/artifacts/repository.
4. Configure Supabase Site URL and precise HTTPS auth callbacks/recovery redirects;
   no wildcard untrusted redirects. Confirm actual email policies. Seed uses
   confirmed `example.invalid` Auth accounts without sending mail. New user
   confirmation/recovery is not claimed to work without observed mail setup.
5. Apply migrations in reviewed order using authorized Supabase CLI
   `supabase link --project-ref <authorized-project-ref>` and
   `supabase db push`, or an approved migration runner. Never remote `db reset`.
   Generate types through the primary's chosen workflow. Configure actual private
   storage/realtime policies/publications only when their module migrations exist.
6. Supply process env privately and run the seed command in README in an exclusive
    setup window. Default assessment adapter uses actual graph/evidence and
    `commit_assessment`; research adapter uses a temporary real moderator session
    for the migration-owned 120-record release. Supply the public key as well as
     service role. Exit 2 is not a fully verified seed. The actual matching adapter
     is integrated and runs on explicit refresh/checkout; never grant fake scores.
7. In a normal non-junction checkout run `npm ci`;
    `npm exec -- tsx src/modules/assessment/validate.ts`;
    `npm exec -- tsx scripts/check-seed.ts`; `npm run typecheck`;
    `npm run lint`; `npm run build`. Record outputs.
   Do not delete/reinstall the shared development `node_modules` junction.
8. Deploy via actual authorized host CLI/integration, record production revision
   and observed HTTPS URL. Push only reviewed source to the actual authorized
   GitHub repository. No deployment or push is authorized by this document alone.
9. Execute all smoke gates below, fix failures, then provide submission details
   and credentials through separate private channels. No form URL was supplied.

## Required live application evidence (all currently unobserved)

| Gate | Evidence required |
|---|---|
| A/B two sessions | Independent browser profiles; genuine Auth login; discovery both directions; independent interest; one connection and exactly two reservations |
| New/free account | Invite signup/adult/consent → assessment save/back/resume → reflection correction → honest supply → demo checkout; reload persists; repeated payment grants once |
| No supply | Kolkata-only fixture; assessment complete if required; actual insufficient availability, checkout denied, real waitlist action |
| Games/chat | Independent answers; partner answer unreadable by REST before reveal; both submit/reveal; optional WHY, persisted messages; reload/device resume |
| Credits/lifecycle | Qualification confirmations consume once; end/block releases/restores per policy; paused/expired/exhausted states preserve permitted existing conversation |
| Authorization | Third account denied private profiles/messages/game answers; free discovery denied; cross-cohort/research denied; blocks immediately gate all pair access |
| Trust/privacy | Moderator role enforced; report and audited action; disposable user export/deletion; research withdrawal; no secret in client bundle or Git |
| Research | Migration-owned 120 isolated synthetic records; authorized release/dashboard count and suppression/complement checks; no raw exports or contribution to dating supply |
| PWA | Actual HTTPS manifest/icons, service worker scope, install where supported, offline neutral fallback; no private cache, mobile/desktop/keyboard checks |
| Policies | Fictional/demo and attestation limitations explicit, no real card inputs, prices/refund terms match actual configured plan |

Record only redacted identifiers/results, never passwords, messages, raw private
answers or service-role tokens. Owner hands private credential journal to
evaluators via a secure channel; restrict Windows ACLs as well as Git ignores.

## Recovery and maintenance boundaries

For an upgrade from any pre-intent media handler, stop/drain those old upload
workers before rollout of migration `20261211120800_media_intents.sql` and the new
app. An old worker cannot be assumed to participate in the intent barrier.
Uncertain intents require operator-verified provider/worker quiescence; do not
expire them by elapsed time or manually manufacture an erasure completion receipt.

Do not reset a remote database, rotate evaluator passwords, refresh fixture
activity, recreate deleted users or replenish consumed credits to repair a demo.
Investigate failures and apply reviewed additive fixes. Preserve private journal
backups securely. Inspect/remove a stale local seed lock only after confirming
the process is stopped. If credentials expire, request an explicitly authorized
fixture change instead of silently overwriting evaluation state.

References (runbook sources, not proof of provider eligibility):
[Next deployment](https://nextjs.org/docs/app/guides/deploying-to-platforms),
[Supabase production checklist](https://supabase.com/docs/guides/security/production-checklist),
[OpenNext Cloudflare](https://opennext.js.org/cloudflare/get-started).
