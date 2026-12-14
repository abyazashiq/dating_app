import assert from "node:assert/strict";
import { initialAssessment, canAnswerWithoutRefinement, getQuestion, nextInitialQuestion, questions, type AssessmentSnapshot } from "../src/modules/assessment";
import { assessmentProgress } from "../src/modules/assessment/progress";
import { questionSupportingCopy } from "../src/modules/assessment/presentation";
import { initialFixture } from "./initial-assessment-fixture";
import { aggregateProfile, assessmentReadiness } from "../src/modules/inference";
import { deriveEvidence, featureDefinitions } from "../src/modules/assessment";
import { scoreProfiles, toMatchingFeatures } from "../src/modules/matching/scoring";

const empty: AssessmentSnapshot = { revision: 0, responses: [], corrections: [], consentPurposes: [] };
assert.equal(assessmentProgress(empty).total, 40);
const complete = initialFixture();
assert.equal(complete.responses.length, 40);
assert.equal(initialAssessment(complete).complete, true);
assert.equal(assessmentProgress(complete).percent, 100);
assert.equal(nextInitialQuestion(complete), null);
assert.ok(initialAssessment(complete).areas.every(area => area.answered === 5));
assert.ok(complete.responses.every(response => getQuestion(response.questionId, response.questionVersion)!.sensitivity !== "restricted"));
const missingOne = { ...complete, responses: complete.responses.slice(0, -1) };
assert.equal(initialAssessment(missingOne).complete, false);
assert.equal(initialAssessment(missingOne).remaining, 1);
const evidence = deriveEvidence(complete);
const states = aggregateProfile(evidence, [], 1, "2026-12-14T00:00:00Z");
const reviewed = aggregateProfile(evidence, featureDefinitions.filter(feature => feature.essential).map(feature => ({
  featureId: feature.id, attribute: "value" as const, action: "confirm" as const,
  value: states.find(state => state.featureId === feature.id)!.value, visibility: "private" as const,
  nonNegotiable: false, note: "", createdAt: "2026-12-14T00:00:00Z",
})), 2, "2026-12-14T00:00:00Z");
assert.equal(assessmentReadiness(reviewed, [], complete).ready, true);
assert.equal(assessmentReadiness(reviewed, [], missingOne).ready, false);
const matchingFeatures = toMatchingFeatures(reviewed, featureDefinitions);
const score = scoreProfiles(matchingFeatures, matchingFeatures);
assert.ok(score.eligible && score.mutual >= .65 && score.coverage >= .5,
  "The initial 40-answer path must provide comparable ordinary coverage without buying extra questions");
const skipped = { ...complete, responses: complete.responses.map((response, index) => index === 0 ? { ...response, status: "skipped" as const, optionId: null } : response) };
assert.equal(initialAssessment(skipped).answered, 39, "Skips do not meet the answered threshold");
assert.equal(initialAssessment({ ...empty, responses: Array.from({ length: 40 }, () => complete.responses[0]) }).answered, 1, "Duplicate questions cannot inflate progress");
const extra = questions.find(question => !complete.responses.some(response => response.questionId === question.id) && question.featureIds[0].startsWith("rel."))!;
assert.equal(canAnswerWithoutRefinement(complete, extra), false);
assert.equal(canAnswerWithoutRefinement(complete, getQuestion(complete.responses[0].questionId, complete.responses[0].questionVersion)!), true, "Editing a saved answer remains free");
assert.equal(questionSupportingCopy("Your stated answer is private. It is not a personality label. You can change it later."), "");
assert.equal(questionSupportingCopy("A hypothetical moment, not a label. Choose a plan."), "Choose a plan.");
console.log("PASS: 40 validated answers in eight areas; five each, no restricted requirement; capped/deduped answer-only progress, skip/incomplete denial, free edits versus paid depth and presentation-only copy removal.");
