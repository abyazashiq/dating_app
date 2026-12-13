# Primary public-registration integration — 2026-12-14

## Reported signup failure continuation
Owner reported two 400s followed by five 429s. Redacted actual Auth logs match
`email_address_invalid` (2) and `over_email_send_rate_limit` (5); no schema/invite
failure inferred. Official docs: example/test domains are rejected; default SMTP
is organization-recipient-only and two emails/hour, but custom SMTP status here
is not independently known.
Added static safe error-code feedback and in-flight/client retry-pause handling.
No provider-rate bypass, new email requests, SMTP credential changes or disabled
confirmation. Mounted error regressions use intercepted fake responses only.
Pure mappings and 320/390/1280 mounted UI plus intercepted 400/429 error
regressions passed; duplicate-submit, input preservation, raw-error privacy,
elapsed-time pause and no automatic resubmit verified. Build then sequential
typecheck/lint/content/docs/host gates passed. Source 3f91e99 deployed as
37e15PgrYTF16U1MX39JRiqMBz4U; same intercepted regression passed on HTTPS.
No provider quota/config change or actual SMTP delivery success implied.

Owner amended AGENTS and requested master/public signup change; spec commit
59694a0. Before/after requirements recorded in `../PUBLIC_SIGNUP.md`.
Removed invite field/metadata/errors and fictional-account attestation from signup.
Strict DOB/adult/current consent checks retained in forward migration; pending
email account state and trusted confirmation trigger avoid granting member access
to unconfirmed registrations. No resurrection of suspended/deleted users.
Server guard independently checks confirmed email. Current payment config accepts
public signup independently, still refuses real payments/non-evaluation mode.

Local signup/RLS/confirmation/non-escalation tests pass; fresh migration replay,
communication, games, rights and trust checks pass. Relevant full-schema test Auth
fixtures now explicitly model confirmed emails; dedicated tests cover NULL.
Generated hosted types refreshed. Migrations applied; current authority v7.
No database cleanup/reset or original evaluator data changes.
Build then sequential typecheck, lint/content/docs/host checks passed.
Local browser 320/390/1280 confirmed no invite and captured synthetic intercepted
signup metadata without invite; actual old member login remains valid.
Real Auth no-invite link generation, unconfirmed login denial, confirmation
activation and HTTPS new-user identity passed; disposable account erased through
app and Auth absence verified. No actual inbox delivery was claimed or attempted.
Source 1e5c234 deployed as 7riSH5Td7HQwL9MRFfdUvbrTHFw8. Actual HTTPS no-invite
UI/captured synthetic signup at 320/390/1280 passed; actual original A/B login,
sufficient supply, recommendations and denials pass on v7 with no credit usage.
Mailbox delivery remains unverified; real Auth verification probe used an admin-
generated signup token without sending mail. No invitation field/backend gate
remains in the public registration path.
