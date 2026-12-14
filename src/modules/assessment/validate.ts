import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { activeResponses, allQuestionVersions, answerValue, chapters, deriveEvidence, featureById, featureDefinitions, getQuestion, isEligible, legacyQuestions, macroDomains, nextQuestion, questionById, questions, validateAcceptance, validateAnswer, validateContent, validateFeatureValue } from "./index";
import { aggregateFeature, aggregateProfile, assessmentReadiness, buildReflections, staleTimelineReviews } from "@/src/modules/inference";
import type { AssessmentSnapshot, Correction, Evidence, Question, Response } from "./types";

assert.deepEqual(validateContent(), []);
const invalidPurposeMapping: Question = {
  ...legacyQuestions.find(question => question.id === "life.habits.exercise_routine")!,
  id: "probe.cross-purpose", prompt: "Validation-only cross-purpose mapping",
  prerequisites: [{ type: "consent_active", purpose: "assessment:world.belief" }],
};
questions.push(invalidPurposeMapping); allQuestionVersions.push(invalidPurposeMapping);
questionById.set(invalidPurposeMapping.id, invalidPurposeMapping);
try {
  assert.ok(validateContent().some(error => error.includes("Permission-scoped questions must map only to same-purpose features")),
    "A permission predicate alone cannot authorize unrelated feature targets outside withdrawal scope");
} finally {
  questions.pop(); allQuestionVersions.pop(); questionById.delete(invalidPurposeMapping.id);
}
const master = readFileSync("ReadMeSetupCodebase.md", "utf8");
const expected = [...master.matchAll(/\| [A-H]\d+ `([^`]+)` \| ([^|\r\n]+) \|/g)]
  .flatMap(match => match[2].split(",").map(suffix => `${match[1]}.${suffix.trim()}`));
assert.equal(expected.length, 240);
assert.deepEqual(featureDefinitions.map(feature => feature.id).sort(), expected.sort());
assert.equal(new Set(featureDefinitions.map(feature => feature.dimension)).size, 40);
assert.deepEqual([...new Set(featureDefinitions.map(feature => feature.domain))].sort(), ["A", "B", "C", "D", "E", "F", "G", "H"]);
assert.equal(macroDomains.length, 8);
assert.equal(featureDefinitions.find(feature => feature.id === "life.routine.sleep_schedule")?.sensitivity, "ordinary");
assert.equal(featureDefinitions.find(feature => feature.id === "money.independence.separate_finances")?.sensitivity, "personal");
assert.equal(featureDefinitions.find(feature => feature.id === "world.belief.self_declared_belief")?.role, "context");
assert.equal(featureDefinitions.find(feature => feature.id === "practical.region.accessible_meeting_needs")?.role, "context");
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
assert.equal(questionById.size, 244);
assert.equal(legacyQuestions.length, 243);
assert.equal(new Set(allQuestionVersions.map(question => `${question.id}:${question.version}`)).size, allQuestionVersions.length,
  "Published question ID/version pairs are unique even when the current bank grows");
for (const current of questions) assert.ok(allQuestionVersions.some(question => question.id === current.id && question.version === current.version));
const opening = snapshot();
for (let index = 0; index < 18; index++) {
  const question = nextQuestion(opening)!;
  assert.notEqual(question.sensitivity, "restricted");
  opening.responses.push(answer(question.id, "o1"));
}
const openingEvidence = deriveEvidence(opening);
const openingStates = aggregateProfile(openingEvidence, [], 1, now);
const settled = featureDefinitions.filter(feature => feature.essential).map(feature => ({
  ...correction, featureId: feature.id, value: openingStates.find(state => state.featureId === feature.id)!.value,
}));
const readyStates = aggregateProfile(openingEvidence, settled, 2, now);
assert.equal(assessmentReadiness(readyStates, [], opening).ready, false, "18 moments no longer meet five answers in all eight areas");
assert.equal(assessmentReadiness(readyStates, ["assessment:world.belief"], opening).ready, false, "Optional consent cannot replace required area answers");
assert.ok(new Set(openingStates.map(state => featureDefinitions.find(feature => feature.id === state.featureId)!.domain)).size >= 5);
for (const question of questions.filter(question => ["scenario", "tradeoff"].includes(question.format))) {
  assert.equal(question.featureIds.length, 2);
  for (const option of question.options) assert.ok(option.effects.every(effect =>
    featureDefinitions.find(feature => feature.id === effect.featureId)?.sensitivity === "ordinary" &&
    effect.attribute === "value" && effect.source === "direct"));
}
assert.ok(reflections[0].sentence.includes("handling disagreement"));
assert.ok(!reflections[0].sentence.includes("Your stated choice:"));
// Typed versions never reinterpret an old option as a set, number or date.
const typedSnapshot = snapshot();
const hours = questionById.get("career.balance.weekly_hours_band")!;
assert.equal(hours.version, 2);
typedSnapshot.responses = [answer(hours.id, "o2")];
assert.equal(deriveEvidence(typedSnapshot)[0].observation, "30–45 hours");
const typedResponse = (questionId: string, answer: NonNullable<Response["answer"]>): Response => ({
  id: `typed-${++sequence}`, questionId, questionVersion: questionById.get(questionId)!.version, optionId: null,
  answer, status: "answered", active: true, createdAt: now, presentedOrder: questionById.get(questionId)!.options.map(option => option.id),
});
for (const [questionId, expected] of [
  ["geo.mobility.country_set", "IN"],
  ["geo.mobility.city_set", "bengaluru"],
  ["practical.region.acceptable_meeting_regions", "bengaluru"],
] as const) {
  const geographic = { ...snapshot(), responses: [typedResponse(questionId, { type: "set", optionIds: ["o1"] })] };
  assert.deepEqual(deriveEvidence(geographic)[0].observation, [expected], "Readable geography choices persist controlled codes, not inferred location");
}
typedSnapshot.responses = [typedResponse(hours.id, { type: "range", value: { min: 30, max: 42 } })];
assert.deepEqual(deriveEvidence(typedSnapshot)[0].observation, { min: 30, max: 42 });
const typedStates = aggregateProfile(deriveEvidence(typedSnapshot), [], 1, now);
assert.equal(typedStates[0].valueDefinitionVersion, 3);
assert.equal(typedStates[0].importance, null);
assert.equal(typedStates[0].flexibility, null);
assert.equal(typedStates[0].acceptablePartner, null);
assert.ok(buildReflections(typedStates, 1)[0].sentence.includes("30–42"));
assert.throws(() => validateAnswer(hours, "o2"));
assert.throws(() => validateAnswer(hours, null, { type: "range", value: { min: 50, max: 20 } }));
assert.throws(() => validateAnswer(hours, null, { type: "range", value: { min: 0, max: 101 } }));
const leisure = questionById.get("life.leisure.interest_set")!;
const setResponse = typedResponse(leisure.id, { type: "set", optionIds: ["o1", "o3"] });
validateAnswer(leisure, null, setResponse.answer);
assert.deepEqual(answerValue(leisure, setResponse), ["Arts and making", "Books and ideas"]);
assert.throws(() => validateAnswer(leisure, null, { type: "set", optionIds: ["o1", "o1"] }));
assert.throws(() => validateFeatureValue(featureById.get(leisure.id)!, []));
const rank = questionById.get("moment.leisure-priorities")!;
const ranking = typedResponse(rank.id, { type: "ranking", optionIds: ["o3", "o1", "o4", "o2"] });
validateAnswer(rank, null, ranking.answer);
assert.deepEqual(ranking.answer, { type: "ranking", optionIds: ["o3", "o1", "o4", "o2"] });
assert.throws(() => validateAnswer(rank, null, { type: "ranking", optionIds: ["o1", "o2"] }));
assert.throws(() => validateAnswer(rank, null, { type: "set", optionIds: ["o1", "o2", "o3", "o4"] }));
const timeline = featureById.get("rel.marriage.timeline")!;
assert.deepEqual(validateFeatureValue(timeline, { earliest: "2027-01-01", latest: "2028-12-31" }), { earliest: "2027-01-01", latest: "2028-12-31" });
assert.throws(() => validateFeatureValue(timeline, { earliest: "2027-02-29" }));
assert.throws(() => validateFeatureValue(timeline, { earliest: "2028-01-01", latest: "2027-01-01" }));
assert.throws(() => validateFeatureValue(timeline, {}));
assert.throws(() => validateAcceptance(timeline, { type: "conditional", ruleId: "timeline_overlap", args: { earliest: "2028-01-01" } }));
validateAcceptance(timeline, { type: "conditional", ruleId: "timeline_overlap", args: { earliest: "2027-01-01", latest: "2028-12-31" } });
validateAcceptance(featureById.get(hours.id)!, { type: "range", min: 20, max: 60 });
assert.throws(() => validateAcceptance(featureById.get(hours.id)!, { type: "range", min: -1, max: 60 }));
assert.throws(() => validateAcceptance(timeline, { type: "conditional", ruleId: "run_sql", args: {} }));
const reunion = featureById.get("geo.distance.reunion_plan")!;
validateFeatureValue(reunion, { ruleId: "regular_review", args: { everyMonths: 3 } });
assert.throws(() => validateFeatureValue(reunion, { ruleId: "regular_review", args: { everyMonths: 0 } }));
assert.throws(() => validateFeatureValue(reunion, { ruleId: "regular_review", args: { everyMonths: 3, execute: "anything" } }));
assert.equal(getQuestion(hours.id, 1)?.options[1].label, "30–45 hours");
// Changing a parent invalidates typed dependent evidence but not unrelated values.
typedSnapshot.responses = [
  answer("rel.marriage.marriage_intent", "o1"),
  typedResponse("rel.marriage.timeline", { type: "timeline", value: { earliest: "2028-01-01", latest: "2030-01-01" } }),
  setResponse,
];
assert.ok(deriveEvidence(typedSnapshot).some(item => item.featureId === timeline.id));
typedSnapshot.responses[0] = answer("rel.marriage.marriage_intent", "o3");
assert.ok(!deriveEvidence(typedSnapshot).some(item => item.featureId === timeline.id));
assert.ok(deriveEvidence(typedSnapshot).some(item => item.featureId === leisure.id));
// Conflicts request the unasked direct topic before unrelated optional inventory.
const conflictSnapshot = snapshot();
conflictSnapshot.responses = [
  ...featureDefinitions.filter(feature => feature.essential).map(feature => answer(feature.id, "o1")),
  answer("social.energy.group_size", "o1"), answer("moment.friends-for-dinner", "o1"),
];
const conflictEvidence = deriveEvidence(conflictSnapshot);
const conflictedIds = aggregateProfile(conflictEvidence, [], 1, now).filter(state => state.conflict).map(state => state.featureId);
assert.ok(conflictedIds.length > 0);
// A third topic avoids exhausting the consecutive-topic budget during clarification.
conflictSnapshot.responses.push(answer("life.routine.sleep_schedule", "o1"));
assert.ok(nextQuestion(conflictSnapshot)!.featureIds.some(id => conflictedIds.includes(id)));
assert.equal(nextQuestion(conflictSnapshot)?.clarification, true);
conflictSnapshot.corrections = [{ ...correction, featureId: "social.energy.group_size", value: "One-to-one" }];
assert.notEqual(nextQuestion(conflictSnapshot)?.clarification, true);
const stale = { ...corrected, featureId: "rel.marriage.timeline", value: { earliest: "2025-01-01", latest: "2026-01-01" }, confirmed: true, visibility: "shareable" as const };
assert.deepEqual(staleTimelineReviews([stale], "2026-12-11"), ["rel.marriage.timeline"]);
assert.equal(stale.confirmed, true);
assert.equal(stale.visibility, "shareable");
assert.deepEqual(stale.value, { earliest: "2025-01-01", latest: "2026-01-01" });
assert.deepEqual(staleTimelineReviews([{ ...stale, value: { earliest: "2027-01-01", latest: "2028-01-01" } }], "2026-12-11"), []);
assert.deepEqual(staleTimelineReviews([{ ...stale, featureId: "practical.future.plan_review_date", value: { earliest: "2026-12-11" } }], "2026-12-11"), ["practical.future.plan_review_date"]);
const topicSnapshot = snapshot();
topicSnapshot.responses = [answer("money.spending.saving_vs_spending", "o1"), answer("money.spending.experience_priority", "o1")];
assert.ok(!nextQuestion(topicSnapshot, "money-meaning")?.featureIds.some(id => id.startsWith("money.spending.")));
console.log(JSON.stringify({
  features: featureDefinitions.length, dimensions: 40, macroDomains: macroDomains.length, questions: questions.length,
  sensitivity: Object.fromEntries(["ordinary", "personal", "restricted"].map(sensitivity => [sensitivity, featureDefinitions.filter(feature => feature.sensitivity === sensitivity).length])),
  chapters: chapters.map(chapter => ({ id: chapter.id, count: questions.filter(question => question.chapterId === chapter.id).length })),
  coveredFeatures: new Set(questions.flatMap(question => question.featureIds)).size,
  assertions: "passed: exact master keys, chapter floors, branch edit/revalidation, independent evidence, skip, resume, consent, source precedence, suppression, unknown, sparse map, contextual conflict, ordinal mean, correlation cap, sensitive inference denial, readiness, private reflection",
}, null, 2));
