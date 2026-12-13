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

### Signup-error follow-up — requirements before fix (2026-12-14)
Owner observed two HTTP400s followed by five HTTP429s. Read-only redacted Auth
logs show `email_address_invalid` (2) then `over_email_send_rate_limit` (5), not
invitation/database failures. Official Auth docs state example/test domains can
be rejected; default SMTP is team-address-only and limited to two emails/hour.
Custom SMTP status/inbox delivery has not been independently verified.
- Replace blanket signup failure text with safe static code-specific feedback,
  distinguishing rejected address, provider email configuration, weak password,
  verification and rate limits. Never echo raw errors/emails/passwords.
- Stop duplicate in-flight submits; on 429 apply a client retry pause, without
  promising provider quota resets after that pause or automatically retrying.
- Preserve entered fields so correcting an address does not require retyping.
  Keep provider abuse protections and email-verification requirements intact.
- Test actual mapped codes and mocked mounted 400/429 responses, including no
  duplicate outgoing request during the pause. Do not send repeated real email
  requests or claim a frontend change increases the provider's mail quota.

Follow-up local results: pure mappings and mounted intercepted 400/429 tests
passed. Real inbox guidance, safe provider-configuration distinction, retained
input, single in-flight request, elapsed-time retry pause and no automatic
resubmission verified. Provider raw diagnostics never rendered. Lint/content/docs/
host gates and production build then sequential typecheck passed. No Auth/email
settings or rate limits were changed. Provider quota and successful real-email
delivery remain external conditions, not fixed by UI changes.
Source `3f91e99` deployed as `37e15PgrYTF16U1MX39JRiqMBz4U` to actual
HTTPS; the intercepted 400/429/duplicate/pause suite passed there at mobile/
desktop widths. No additional real signup/email requests were sent.

Operator follow-up: if the project uses built-in SMTP, arbitrary public recipients
require custom SMTP (Dashboard → Authentication → Email/SMTP settings), not
repeated signup attempts or disabling verification. Built-in sending is limited
to organization-team addresses and two emails/hour per official docs. Confirm
actual SMTP settings and test delivery using an owner-authorized real inbox.
Do not infer a real address is accepted from a generated admin link.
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
