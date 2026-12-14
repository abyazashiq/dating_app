import assert from "node:assert/strict";
import { featureDefinitions, nextInitialQuestion, deriveEvidence, type AssessmentSnapshot, type Response } from "../src/modules/assessment";
import { fixtureAnswer } from "./initial-assessment-fixture";
import { aggregateProfile, assessmentReadiness, buildReflections } from "../src/modules/inference";
import { scoreProfiles } from "../src/modules/matching/scoring";
import type { MatchingFeature } from "../src/modules/matching/types";

// Authored fixture choices/confirmations, never claimed as observed member answers.
const snapshot: AssessmentSnapshot = { revision: 0, responses: [], corrections: [], consentPurposes: [] };
const now = "2026-12-11T12:00:00.000Z";
let states = aggregateProfile([], [], 0, now), answered = 0;
while (!assessmentReadiness(states, [], snapshot).ready && answered < 40) {
  const question = nextInitialQuestion(snapshot);
  assert.ok(question, "An eligible core question must exist");
  const option = question.options[0];
  snapshot.responses.push({
    id: crypto.randomUUID(), questionId: question.id, questionVersion: question.version,
    ...fixtureAnswer(question), status: "answered", active: true, createdAt: now,
    presentedOrder: question.options.map(o => o.id),
  } as Response);
  for (const effect of option.effects.filter(e => e.attribute === "value")) {
    const definition = featureDefinitions.find(f => f.id === effect.featureId)!;
    snapshot.corrections.push({
      featureId: effect.featureId, attribute: "acceptablePartner", value: { type: "set", values: [effect.observation] },
      action: "correct", visibility: "private", nonNegotiable: false, note: "", createdAt: now,
    });
    if (definition.essential) snapshot.corrections.push({
      featureId: effect.featureId, attribute: "value", value: effect.observation,
      action: "confirm", visibility: "private", nonNegotiable: false, note: "", createdAt: now,
    });
  }
  answered++;
  states = aggregateProfile(deriveEvidence(snapshot), snapshot.corrections, answered, now);
  if (answered === 16) assert.ok(buildReflections(states, answered).length >= 3, "The short core path must produce useful reflection");
}
assert.ok(assessmentReadiness(states, [], snapshot).ready, "Five answers in each of eight areas plus essential review meet readiness without restricted consent");
assert.ok(buildReflections(states, answered).length >= 3);
const features: MatchingFeature[] = states.flatMap(s => {
  const d = featureDefinitions.find(f => f.id === s.featureId)!;
  return ["scored", "gating"].includes(d.role) ? [{
    id: s.featureId, domain: d.domain, dimension: d.dimension, kind: d.kind, value: s.value,
    importance: s.importance, acceptablePartner: s.acceptablePartner,
    nonNegotiable: s.nonNegotiable, confirmed: s.confirmed, visibility: s.visibility, sensitivity: d.sensitivity,
  }] : [];
});
const result = scoreProfiles(features, features);
assert.ok(result.eligible && result.mutual >= .65 && result.coverage >= .5);
assert.deepEqual(result.reasons, [], "Private fixture choices cannot leak through reasons");
console.log(`PASS: actual content/evidence/correction/readiness pipeline with ${answered} answered prompts plus ${snapshot.corrections.length} explicit fixture declarations; private compatible fixture ranks above default thresholds`);
