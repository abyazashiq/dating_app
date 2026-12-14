# Identity (M01)

## Profile controls (2026-12-14)
Profile/onboarding preferences use native keyboard-accessible age sliders, current
values and inclusive 18–120 bounds. Crossing a bound adjusts the other, so the
submitted range remains ordered. Existing server validation is unchanged.
Selected preference/avatar tiles and larger save/preview/continue actions retain
native form semantics. Authenticated UX smoke changes controls without saving.

## Public registration (supersedes historical invite-only notes below)
Auth errors use allowlisted code-specific feedback, never raw provider messages.
Rejected/test email addresses, SMTP-recipient configuration, weak passwords and
rate limits are distinguished. In-flight submits are deduplicated; a 429 pauses
manual retry for 60 seconds based on elapsed time, with no automatic retry or
promise that the upstream quota resets after that pause. Existing fields remain.
`SMOKE_AUTH_ERROR_CASES=true` adds fully intercepted 400/429 browser regressions.

Owner-approved signup now requires no invitation. Migration 20261213185431
retains adult/DOB/current consent checks, ignores legacy invite metadata and
keeps role/mode/cohort server-owned. Unconfirmed Auth users are `pending_email`;
trusted Auth confirmation activates only pending accounts. Server guards also
require verified email. Historical invitations remain unused, not deleted.
Decision authority advanced to v7 separately. `docs/PUBLIC_SIGNUP.md` records
actual provider/email-setting/browser evidence and mail-delivery limitations.

## Account-entry polish (2026-12-13)
Auth uses natural account headings, accessible required labels, password-manager
autocomplete/show-hide and local-only strength guidance on signup/reset (never
on existing login passwords). DOB uses labelled day/month/direct-year controls
with real Gregorian/adult/exact-120 validation; server checks remain authoritative.
Biography is explicitly optional; profile essentials/preference groups required.
Signup consent links now resolve to `/legal/terms` and `/legal/privacy`.
No invite removal/cohort change/data deletion is implied by these UI changes.
`npm run check:auth-inputs` covers pure boundaries; `npm run smoke:auth-ux` tests
mounted UI. Details and observed limitations: `docs/AUTH_UX_IMPROVEMENTS.md`.

Cookie-bound Supabase Auth and private identity records. This module is evaluation
only; it makes no identity-verification claim. Apply the platform migration before
`supabase/migrations/20261211010000_identity.sql`. No migration has been applied by
this module's agent.

## Database contract

- `accounts`: packet columns, plus `created_at`, `updated_at`.
- `member_profiles(user_id,display_name,city_id,bio,gender,intention,avatar_seed)`.
- `partner_preferences(user_id,min_age,max_age,genders,city_ids,intentions)`.
- `regions(id text,name,country_code,active)`: seven curated Indian regions.
- `invites(id,code_hash,cohort,expires_at,max_uses,uses,created_at)`.
- `consents(user_id,purpose,version,granted_at,withdrawn_at)`.

Invitations must be provisioned by a trusted operator/service, with SHA-256 of a
cryptographically random, case-sensitive code, expiry, and bounded `max_uses`.
Never commit the raw code. No browser table writes are granted. The Auth BEFORE
INSERT trigger validates invitation, private DOB (18–120), adult attestation and
current required consent, atomically consumes one use, and creates the account.
The Auth FK is deferred until commit to allow this BEFORE trigger. Sensitive
signup metadata is removed before persistence. Even admin seed Auth creation must
provide `invite_code`, ISO `dob`, `adult_attestation: true`, and `terms_version` /
`privacy_version: "2026-12-11"` in `user_metadata`. Roles/cohort/mode metadata is
ignored; trusted seed SQL may update app role/cohort separately.

Profile/preference edits lock the account and compare `profile_version`, validate
regions, update the two records atomically, and increment the version. They do not
grant discovery eligibility or paid access. Two-sided preference checking is an
eligibility helper, not matching or supply authorization.

## Public interface

Import server functions/types from `@/src/modules/identity` (see progress report).
Client forms use module-local `schemas.ts`; it contains no credentials/services.
`projectAllowedProfile` only creates a whitelist: its caller must authorize the
recommendation/connection, cohort and block state before returning it. No public
profile browsing endpoint exists here.

## Auth deployment

Set the starter Supabase public URL/key and server `APP_BASE_URL`. Configure Auth
site URL, allowed `/auth/callback` redirect, email delivery/confirmation, provider
password policy and abuse limits. PKCE callback and token-hash `/auth/confirm`
flows support signup/recovery with fixed local destinations, not arbitrary URLs.
Signup works with confirmation on or off according to provider configuration.
Recovery depends on configured email delivery. No secrets or fixture passwords
are included.

`/login`, `/signup`, `/forgot-password`, `/verify`, `/onboarding`, `/profile` are
implemented. Existing `/auth/login`, `/auth/sign-up`, `/auth/forgot-password`
use the same replacement forms. Primary must allow new public auth routes in the
shared starter proxy. Missing configuration and failed saves remain explicit.
Private server UI uses request-time `connection()` and Suspense (Cache Components
compatible); API/callback responses use private no-store.

Run `npm run typecheck`. `node src/modules/identity/check-lint.mjs` checks owned
files with current Next flat configs without altering shared root configuration.
Full build can use `node node_modules/next/dist/bin/next build --webpack` when
Turbopack cannot follow the worktree's external node_modules junction.

## W11 consent correction (supersedes broad optional-consent notes above)

Profile no longer presents research or broad sensitive-topic authority. It links
to Settings for the single research choice/history and Chapters for actual per-pack
permission/withdrawal. The old broad sensitive flag is retired in additive migration
121000 and legacy writes now fail with guidance; retiring that flag does not pretend
to erase actual per-pack data. Research service/action and legacy SQL callers all
write the research module's existing authority/history through public interfaces.

The explicitly delegated `src/core/auth.ts`/`api.ts` add opt-in privacy-rights auth,
not a relaxation of default member authentication. `POST /me/consents` accepts the
same rights auth and forwards research to the canonical authority; suspended
members may withdraw but not opt in. See trust README for deleted-JWT denial,
standalone rights access and operator workflow.
