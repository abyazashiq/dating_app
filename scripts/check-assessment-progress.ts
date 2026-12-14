import assert from "node:assert/strict";
import { assessmentProgress } from "../src/modules/assessment/progress";
import { corePath } from "../src/modules/assessment/engine";
import { chapters, questions, isEligible, type AssessmentSnapshot } from "../src/modules/assessment";

const empty: AssessmentSnapshot = { revision: 0, responses: [], corrections: [], consentPurposes: [] };
assert.deepEqual(assessmentProgress(empty), { explored: 0, total: 18, percent: 0 });
const response = (id: string, status: "answered" | "skipped" = "answered") => ({
  id: crypto.randomUUID(), questionId: id, questionVersion: questions.find(q => q.id === id)!.version,
  optionId: status === "skipped" ? null : "o1", status, active: true, createdAt: "2026-12-14T00:00:00Z", presentedOrder: [],
});
const one = { ...empty, responses: [response(corePath[0])] };
assert.equal(assessmentProgress(one).explored, 1);
assert.equal(assessmentProgress({ ...empty, responses: [response(corePath[0], "skipped")] }).explored, 1);
assert.equal(assessmentProgress({ ...one, responses: [...one.responses, response(corePath[0])] }).explored, 1);
assert.equal(assessmentProgress({ ...empty, responses: corePath.map(id => response(id)) }).percent, 100);
for (const chapter of chapters) {
  assert.equal(assessmentProgress(empty, chapter.id).total,
    questions.filter(q => q.chapterId === chapter.id && isEligible(q, empty)).length);
}
const restricted = questions.find(q => q.prerequisites.some(p => p.type === "consent_active"))!;
const purpose = restricted.prerequisites.find(p => p.type === "consent_active")!;
assert.ok(purpose.type === "consent_active");
const withoutPermission = { ...empty, responses: [response(restricted.id)] };
assert.equal(assessmentProgress(withoutPermission, restricted.chapterId).explored, 0);
const withPermission = { ...withoutPermission, consentPurposes: [purpose.purpose] };
assert.equal(assessmentProgress(withPermission, restricted.chapterId).total,
  questions.filter(q => q.chapterId === restricted.chapterId && isEligible(q, withPermission)).length);
assert.ok(assessmentProgress(withPermission, restricted.chapterId).total >= assessmentProgress(withoutPermission, restricted.chapterId).total);
assert.deepEqual(assessmentProgress(empty, "unknown"), { explored: 0, total: 0, percent: 0 });
console.log("PASS: opening progress, saved-answer/skip/dedup/completion, chapter eligibility, consent and empty denominators; no readiness or timing claims.");
