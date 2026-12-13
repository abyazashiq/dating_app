# Primary account-entry/checkout polish

Requirements and boundaries recorded first in `../AUTH_UX_IMPROVEMENTS.md`.
Implemented local-only password guidance/show-hide/confirmation feedback,
day/month/direct-year DOB controls with strict Gregorian/age validation,
required/optional markers and actual legal-route links. Existing exact Email/
Password accessible names and current-password autocomplete preserved.
Signup/reset share guidance; existing login passwords are not graded.

Checkout heading/action/receipt use normal membership wording and quiet no-charge
copy, without claiming a real charge. No schema/auth policy change, real gateway,
data deletion, original evaluator mutation or removal of invite controls.
Public registration remains outside this pass under current repository policy.
Pure auth-input, lint, content/docs, host-limit and notices checks passed;
production build then standalone typecheck passed. Browser at 320/390/1280
checked local strength/toggle/mismatch, direct-year DOB, invalid calendar/required
labels/legal links and no overflow/runtime errors. Existing real A login and
read-only profile label checks passed. Mocked checkout presentation passed,
without order/payment/profile mutation. Mobile signup screenshot reviewed
privately; no real credentials in screenshots/output.
Profile-read test now waits for streamed content before assertions.
Source `b4ff6c8` deployed as `DJqc7UriLuBFRUr9uNdBFqD2n5Fd` on actual
production HTTPS. All three viewport controls checks, real unchanged login/
read-only profile and explicitly mocked checkout presentation checks passed again.
