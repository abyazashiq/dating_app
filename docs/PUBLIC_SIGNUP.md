# Public email signup — requirements before implementation (2026-12-14)

Owner updated `AGENTS.md`; explicit master amendment committed as `59694a0`.
Public registration is now permitted without invitation codes. This is a real
requirement change, not retroactive acceptance of the old implementation.

## Required changes
- Remove invitation field, submitted metadata and invitation-related signup
  errors; adult checkbox attests adulthood, not that the registrant is fictional.
- Forward-only signup-trigger migration: retain DOB/adult/versioned consent,
  server-owned member role/mode/cohort, sensitive metadata minimization and RLS.
  Existing invitations may remain historical but cannot gate or be consumed by
  new signup. No reset, reclassification or deletion of existing users.
- Require confirmed email before member access server-side and in database
  authorization. New unconfirmed registrations stay `pending_email`, not active;
  trusted Auth confirmation activates only pending registrations. Never restore
  suspended/deleted accounts as a side effect of email changes.
- Allow public signup configuration independently of simulated payments.
  Real payment gateway remains disabled. Do not weaken payment/credit invariants.
- Advance decision authority to `mutual-v7` for changed registration authorization;
  recheck discovery/media/game/notification guards and preserve old rows as
  non-authoritative history. No preference/score threshold changes.
- Verify actual Supabase email signup/confirmation settings. No claim of inbox
  delivery from an admin-generated link or mocked browser test.
- Test no-code signup/legacy invalid-code non-gating, age/consent denials,
  unconfirmed RLS/RPC/member denial, confirmation activation, non-resurrection,
  metadata escalation denial and existing verified-fixture behavior.
- Build/lint/type/content/docs/host gates, fresh migration replay, actual hosted
  migration/Auth checks and HTTPS no-invitation UI verification before handoff.

## Results and limits
- Both reviewed migrations applied remotely, 35 total; authority v7, all public
  tables RLS and anonymous public-function execute count zero. Official public
  types regenerated after the new function; v7 changes defaults only.
- Local 35-migration signup suite passed no-invite/invalid-legacy-invite signup,
  pending-email RLS/RPC denial, age/consent/metadata guards, activation and
  suspended/deleted non-resurrection. Full DB smoke, communication replays,
  76 trust/46 rights assertions, game/notification guards and old/current-model
  media tests passed in their recorded local scopes.
- Auth public settings actually report email signup enabled, signup enabled,
  automatic email confirmation false and anonymous users disabled.
- Actual Auth admin-generated signup link with no invite created a pending
  disposable account. Password login before confirmation was denied. Actual
  Auth token verification activated it; HTTPS member identity then worked.
  Its own application deletion completed and Auth absence was verified.
  This tests the actual signup hook/confirmation, not email inbox delivery or
  an external SMTP provider. No mail was sent to a fictional recipient.
- Production-localhost browser at 320/390/1280 confirmed no invitation field,
  intact controls and captured mocked signup metadata without `invite_code`.
  Real existing member login/read-only profile and mocked checkout UI passed.
- Lint/content/docs/host limits, build then sequential standalone typecheck passed.
  Public production flag configured without trailing newline; payment flags
  remain unchanged. Existing user data untouched except disposable probe erased.
- Source `1e5c234` actually deployed as `7riSH5Td7HQwL9MRFfdUvbrTHFw8`,
  Hobby/Node24/iad1, aliased to https://common-ground-evaluation.vercel.app.
  Actual HTTPS browser at 320/390/1280 confirmed no invite field and captured
  intercepted signup metadata without a code. Existing real member login/profile
  and mocked checkout UI passed; real independent A/B supply/reciprocal
  recommendations and free/no-supply/cross-user denials also pass on v7.
  A/B remain unconnected with zero reserved/consumed credits.
