import assert from "node:assert/strict";
import { legalNotices } from "../legal";
import { reportSchema, moderationSchema, deletionSchema, settingsSchema } from "../types";
import { researchConsentSchema } from "../../research/types";
for (const key of ["privacy", "terms", "community", "refund", "research"] as const) {
  assert.ok(legalNotices[key].sections.length >= 3);
  for (const [heading, text] of legalNotices[key].sections) {
    assert.ok(heading.length > 5 && text.length > 100);
    assert.ok(!/\bTODO\b|\blorem ipsum\b/i.test(text));
  }
}
assert.ok(!reportSchema.safeParse({ targetId: "not-a-uuid", category: "other", evidenceNoticeAccepted: true }).success);
assert.ok(!reportSchema.safeParse({ targetId: crypto.randomUUID(), category: "other", evidenceNoticeAccepted: false }).success);
assert.ok(!moderationSchema.safeParse({ reportId: crypto.randomUUID(), action: "promote", reason: "A sufficiently long reason", version: 1 }).success);
assert.ok(!deletionSchema.safeParse({ password: "example-only", confirmation: "delete" }).success);
assert.ok(!settingsSchema.safeParse({ notificationsEnabled: true, focusMode: false, pauseDiscovery: false, role: "admin" }).success);
assert.ok(!researchConsentSchema.safeParse({ active: true, version: "old-notice" }).success);
assert.ok(researchConsentSchema.safeParse({ active: false, version: "2026-12-11" }).success);
console.log("PASS: 5 legal notices and local trust/research input validation checks. No live service assertion.");
