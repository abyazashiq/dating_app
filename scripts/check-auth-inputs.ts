import assert from "node:assert/strict";
import { birthDateError, birthDateFromParts } from "../src/modules/identity/birth-date";
import { passwordGuidance } from "../src/core/password-guidance";
import { authFeedback } from "../src/modules/identity/auth-feedback";

for (const [day, month, year, expected] of [
  ["29", "2", "2000", "2000-02-29"], ["29", "2", "1900", ""],
  ["29", "2", "2001", ""], ["31", "4", "1995", ""],
  ["1", "1", "1995", "1995-01-01"], ["0", "1", "1995", ""],
  ["1", "13", "1995", ""], ["1", "1", "95", ""], ["", "1", "1995", ""],
] as const) assert.equal(birthDateFromParts(day, month, year), expected);
const today = "2026-12-13";
assert.equal(birthDateError("2008-12-13", today), null);
assert.ok(birthDateError("2008-12-14", today));
assert.equal(birthDateError("1906-12-13", today), null);
assert.ok(birthDateError("1906-12-12", today));
for (const value of ["", "future", "2027-01-01", "2000-02-30", "2000-1-01", "2000-01-01T00:00:00Z"]) {
  assert.ok(birthDateError(value, today));
}
assert.equal(birthDateError("2008-02-29", "2026-02-28"), "You must be at least 18 to join.");
assert.equal(birthDateError("2008-02-29", "2026-03-01"), null);
assert.equal(birthDateError("1904-02-29", "2024-02-29"), null);
assert.ok(birthDateError("1904-02-28", "2024-02-29"));
assert.equal(passwordGuidance("").score, 0);
assert.equal(passwordGuidance("short").label, "Too short");
for (const value of ["password123456789", "aaaaaaaaaaaaaaaaaaaaaaaa", "abcdabcdabcdabcd", "welcome-to-my-account"]) {
  assert.equal(passwordGuidance(value).score, 1);
}
assert.ok(passwordGuidance("meadow canoe violet lantern").score >= 3);
assert.ok(passwordGuidance("Synthetic!Phrase72-Unique").score >= 3);
assert.equal(passwordGuidance("twelvechars!").score, 2);
assert.match(authFeedback({ code: "email_address_invalid", status: 400 }).message, /real inbox/);
assert.match(authFeedback({ code: "email_address_not_authorized" }).message, /operator/);
assert.match(authFeedback({ code: "weak_password" }).message, /password/);
assert.equal(authFeedback({ code: "over_email_send_rate_limit", status: 429 }).retryAfterSeconds, 60);
assert.equal(authFeedback({ status: 429 }).retryAfterSeconds, 60);
assert.equal(authFeedback({ code: "email_address_invalid" }).retryAfterSeconds, 0);
const privateError = { code: "unknown", status: 500, message: "private-address@example.invalid password-do-not-print" };
assert.ok(!authFeedback(privateError).message.includes(privateError.message));
console.log("PASS: Gregorian DOB/leap/adult/exact-120 boundaries and local-only password guidance/common/repeated/passphrase cases.");
console.log("PASS: allowlisted Auth errors, invalid address versus email configuration/rate limits, safe unknown fallback and retry pause.");
