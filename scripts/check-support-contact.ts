import assert from "node:assert/strict";
import { parseSupportContact } from "../src/core/support-contact";

assert.deepEqual(parseSupportContact(" help+evaluation@example.invalid "), {
  address: "help+evaluation@example.invalid", href: "mailto:help%2Bevaluation@example.invalid",
});
for (const value of [
  undefined, "", "not an email", "javascript:alert(1)", "a@example.invalid?subject=unsafe",
  "a@example.invalid\r\nBcc:other@example.invalid", "a%0aBcc@example.invalid",
  "\na@example.invalid", "a@example.invalid\r\n",
  "Display Name <a@example.invalid>", "a..b@example.invalid", "a.@example.invalid",
  "a@-example.invalid", "a@example..invalid", "a@" + "x".repeat(64) + ".invalid",
]) assert.equal(parseSupportContact(value), null);
console.log("PASS: support-contact projection accepts a conventional mailbox and rejects missing/unsafe input.");
