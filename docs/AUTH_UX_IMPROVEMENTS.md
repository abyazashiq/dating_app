# Account-entry and checkout polish — requirements before implementation

2026-12-14 supersession: owner subsequently changed project/master policy to
public email registration. The historical unchanged-invite boundary/results
below describe the earlier UX pass; `PUBLIC_SIGNUP.md` records its subsequent
removal from UI and database and required email-verification behavior.

Owner request: simpler login/signup, password guidance, easier DOB selection,
obvious required/optional fields and less repetitive evaluation/demo branding.

## Intended changes
- Retain existing product typography/tokens and responsive card layout. Make
  account labels/action names natural; remove redundant marketing-like warnings
  from login headings without misrepresenting existing fictional profiles.
- Password show/hide, password-manager autocomplete, local-only strength guidance,
  visible 12-character minimum on new passwords, confirmation mismatch feedback.
  Never send a password to strength services, analytics, console or storage.
  A visual estimate is not a guarantee or a replacement for provider enforcement.
- Three explicitly labelled DOB controls with direct year selection/entry;
  no decades of calendar navigation. Validate actual Gregorian dates, adult
  cutoff and 120-year upper bound before signup; server validation retained.
- Required markers are text, not color alone; optional biography and optional
  permissions labelled separately. Preserve accessible input names.
- Natural Checkout / Activate membership wording; remove repeated bold demo
  callouts, keep concise truthful no-charge wording by the action, and never
  describe a simulated transaction as an actual charge.

## Boundaries
No database deletion/reset, new real payment integration, policy/schema migration,
new real-user cohort or silent removal of current invite/eligibility controls.
Public signup conflicts with the current controlling evaluation-only/invite-gated
configuration and is not claimed complete by frontend polish. No master edits
to conceal that limitation; no false claims about charge or identity verification.

## Acceptance
Pure date boundaries (leap/invalid/future/underage/exactly-18/too-old), password
guidance including common/repetitive strings and passphrases; mounted mobile/
desktop form controls/strength/toggle/mismatch/required labels; no secret logs;
existing real A/B login unchanged. Checkout state and authorization stay SQL-owned.
Run lint, content/docs validation, host-limit, build then sequential typecheck.
Record observed results below; source changes alone are not browser evidence.

## Results
- Passed pure Gregorian/leap/invalid/future/exact-18/exact-120 checks and local
  common/repetitive/short/passphrase guidance (`npm run check:auth-inputs`).
- Passed lint, content/docs validation, host-limit and notices regeneration;
  production build then sequential standalone typecheck.
- Actual production-localhost browser at 320/390/1280 passed strength, show/hide,
  confirmation mismatch, direct-year/date assembly/invalid calendar, required
  labels, legal links and no overflow/runtime errors. No signup request sent.
- Real existing member A browser login still passed; profile labels checked
  read-only, optional bio remains non-required. No profile save/credit mutation.
- Checkout heading/action/receipt tested with deliberately intercepted fake order
  responses. This verifies presentation only, not a new payment backend test.
- Initial read-only profile assertion ran before streamed content was ready;
  explicit readiness wait fixed the harness. No product/backend error asserted.
- Public signup/invite removal is not implemented; data and schema untouched.
  Existing no-charge/fictional-account facts remain truthful, with reduced
  repetitive auth/checkout branding rather than a claim of real transactions.
- Source `b4ff6c8` actually deployed as `DJqc7UriLuBFRUr9uNdBFqD2n5Fd`,
  Hobby/Node24/iad1, aliased to https://common-ground-evaluation.vercel.app.
  The same 320/390/1280 UX checks, real read-only member login/profile check and
  mocked checkout presentation checks passed against actual production HTTPS.
