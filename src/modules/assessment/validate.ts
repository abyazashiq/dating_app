import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { activeResponses, chapters, deriveEvidence, featureDefinitions, isEligible, nextQuestion, questionById, questions, validateContent } from "./index";
import { aggregateFeature, aggregateProfile, assessmentReadiness, buildReflections } from "@/src/modules/inference";
import type { AssessmentSnapshot, Correction, Evidence, Response } from "./types";

assert.deepEqual(validateContent(), []);
const master = readFileSync("ReadMeSetupCodebase.md", "utf8");
const expected = [...master.matchAll(/\| [A-H]\d+ `([^`]+)` \| ([^|\r\n]+) \|/g)]
  .flatMap(match => match[2].split(",").map(suffix => `${match[1]}.${suffix.trim()}`));
assert.equal(expected.length, 240);
assert.deepEqual(featureDefinitions.map(feature => feature.id).sort(), expected.sort());
assert.equal(new Set(featureDefinitions.map(feature => feature.dimension)).size, 40);
const floors = [16, 20, 16, 18, 15, 15, 12, 8];
chapters.forEach((chapter, index) => assert.ok(questions.filter(question => question.chapterId === chapter.id).length >= floors[index]));
const snapshot = (): AssessmentSnapshot => ({ revision: 0, responses: [], corrections: [], consentPurposes: [] });
let sequence = 0;
function answer(questionId: string, optionId: string, status: "answered" | "skipped" = "answered"): Response {
  return { id: `response-${++sequence}`, questionId, optionId, status, active: true, createdAt: `2026-12-11T12:00:${String(sequence).padStart(2, "0")}Z`, questionVersion: 1, presentedOrder: ["o1", "o2", "o3", "o4"] };
}
const state = snapshot();
assert.equal(nextQuestion(state)?.id, "rel.intent.objective");
state.responses = [answer("rel.marriage.marriage_intent", "o1"), answer("rel.marriage.timeline", "o1"), answer("interact.conflict.repair_timing", "o2")];
assert.equal(activeResponses(state).filter(response => response.active).length, 3);
state.responses[0] = answer("rel.marriage.marriage_intent", "o3");
assert.equal(activeResponses(state).find(response => response.questionId === "rel.marriage.timeline")?.active, false);
assert.ok(!deriveEvidence(state).some(evidence => evidence.featureId === "rel.marriage.timeline"));
assert.ok(deriveEvidence(state).some(evidence => evidence.featureId === "interact.conflict.repair_timing"));
state.responses[0] = answer("rel.marriage.marriage_intent", "o1");
assert.ok(activeResponses(state).find(response => response.questionId === "rel.marriage.timeline")?.active);
state.responses.push(answer("life.leisure.sports_interest", "o1", "skipped"));
assert.notEqual(nextQuestion(state)?.id, "life.leisure.sports_interest");
assert.deepEqual(nextQuestion(JSON.parse(JSON.stringify(state))), nextQuestion(state));
const restricted = questions.find(question => question.sensitivity === "restricted")!;
assert.equal(isEligible(restricted, state), false);
state.consentPurposes = restricted.prerequisites.flatMap(predicate => predicate.type === "consent_active" ? [predicate.purpose] : []);
assert.equal(isEligible(restricted, state), true);
const now = "2026-12-11T12:00:00Z";
const definition = featureDefinitions.find(feature => feature.id === "interact.conflict.repair_timing")!;
const evidence = deriveEvidence(state).filter(item => item.featureId === definition.id);
const correction: Correction = { featureId: definition.id, attribute: "value", value: definition.options[2], action: "correct", visibility: "private", nonNegotiable: false, note: "A private explanation", createdAt: now };
const corrected = aggregateFeature(definition, evidence, [correction], 2, now);
assert.equal(corrected.value, definition.options[2]);
assert.equal(corrected.source, "corrected");
assert.equal(aggregateFeature(definition, evidence, [{ ...correction, action: "remove", value: null }], 3, now).value, null);
assert.equal(aggregateFeature(definition, [], [], 1, now).value, null);
assert.equal(aggregateFeature(definition, [], [], 1, now).importance, null);
assert.deepEqual(aggregateProfile([], [], 1, now), []);
const conflicting: Evidence[] = [evidence[0], { ...evidence[0], id: "other", questionId: "other", observation: definition.options[3] }];
assert.equal(aggregateFeature(definition, conflicting, [], 1, now).conflict, true);
const contextual = conflicting.map((item, index) => ({ ...item, context: index ? "busy_day" : "free_day" }));
assert.equal(aggregateFeature(definition, contextual, [], 1, now).value, null);
const ordinal = { ...definition, kind: "ordinal" as const, elicitation: "direct_or_inference" as const };
const numeric = conflicting.map((item, index) => ({ ...item, observation: index, weight: 1 }));
assert.equal(aggregateFeature(ordinal, numeric, [], 1, now).value, 0.5);
const repeated = [evidence[0], { ...evidence[0], id: "repeat", createdAt: "2026-12-12T00:00:00Z" }];
assert.equal(aggregateFeature(definition, repeated, [], 1, now).evidenceStrength, 0.5);
assert.equal(aggregateFeature(definition, [{ ...evidence[0], source: "inferred" }], [], 1, now).value, null);
assert.equal(assessmentReadiness([corrected], []).ready, false);
const reflections = buildReflections([corrected], 2);
assert.equal(reflections[0].visibility, "private");
assert.equal(reflections[0].profileVersion, 2);
assert.ok(!JSON.stringify(reflections).includes(correction.note));
assert.equal(questionById.size, 240);
console.log(JSON.stringify({
  features: featureDefinitions.length, dimensions: 40, questions: questions.length,
  chapters: chapters.map(chapter => ({ id: chapter.id, count: questions.filter(question => question.chapterId === chapter.id).length })),
  coveredFeatures: new Set(questions.flatMap(question => question.featureIds)).size,
  assertions: "passed: exact master keys, chapter floors, branch edit/revalidation, independent evidence, skip, resume, consent, source precedence, suppression, unknown, sparse map, contextual conflict, ordinal mean, correlation cap, sensitive inference denial, readiness, private reflection",
}, null, 2));
