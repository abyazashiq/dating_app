/** Real authored response -> evidence -> correction -> matching adapter, no DB fixture scores. */
import assert from "node:assert/strict";
import { questionById, featureDefinitions, deriveEvidence, type AssessmentSnapshot, type Response } from "../src/modules/assessment";
import { aggregateProfile } from "../src/modules/inference";
import { toMatchingFeatures, scoreProfiles } from "../src/modules/matching/scoring";
import { practicalFeasibility } from "../src/modules/matching/feasibility";

const now = "2026-12-11T00:00:00.000Z";
const empty = (): AssessmentSnapshot => ({ revision: 0, responses: [], corrections: [], consentPurposes: [] });
function response(id: string, answer?: Response["answer"], version = questionById.get(id)!.version, optionId: string | null = null): Response {
  return { id: crypto.randomUUID(), questionId: id, questionVersion: version, optionId,
    ...(answer ? { answer } : {}), active: true, status: "answered", createdAt: now, presentedOrder: questionById.get(id)!.options.map(o => o.id) } as Response;
}
const story = empty();
story.responses = [
  response("geo.distance.distance_acceptance", undefined, 1, "o2"),
  response("geo.distance.reunion_plan", { type: "conditional", value: { ruleId: "target_reunion_window", args: { earliest: "2027-03-01", latest: "2027-09-30" } } }),
  response("practical.time.meeting_availability", { type: "set", optionIds: ["o1", "o2"] }),
];
const evidence = deriveEvidence(story);
const direct = aggregateProfile(evidence, [], 1, now);
story.corrections = direct.map(state => ({
  featureId: state.featureId, definitionVersion: state.valueDefinitionVersion, attribute: "value",
  value: state.value, action: "confirm", visibility: "private", nonNegotiable: false, note: "", createdAt: now,
}));
const states = aggregateProfile(evidence, story.corrections, 2, now);
const actual = toMatchingFeatures(states, featureDefinitions);
assert.equal(actual.find(f => f.id === "geo.distance.reunion_plan")?.kind, "conditional");
assert.equal(actual.find(f => f.id === "practical.time.meeting_availability")?.kind, "set");
assert.equal(practicalFeasibility(actual, actual, "bengaluru", "pune").eligible, true,
  "The actual typed reunion question can produce an explicitly permitted bounded arrangement");
const refused = actual.map(f => f.id === "geo.distance.distance_acceptance" ? { ...f, value: "No" } : f);
assert.equal(practicalFeasibility(refused, actual, "bengaluru", "pune").eligible, false);
const unconfirmed = actual.map(f => f.id === "geo.distance.reunion_plan" ? { ...f, confirmed: false } : f);
assert.equal(practicalFeasibility(unconfirmed, actual, "bengaluru", "pune").pending, true);

const old = empty(), typed = empty();
old.responses = [response("career.balance.weekly_hours_band", undefined, 1, "o2")];
typed.responses = [response("career.balance.weekly_hours_band", { type: "range", value: { min: 30, max: 45 } })];
const legacyFeatures = toMatchingFeatures(aggregateProfile(deriveEvidence(old), [], 1, now), featureDefinitions);
const typedFeatures = toMatchingFeatures(aggregateProfile(deriveEvidence(typed), [], 1, now), featureDefinitions);
assert.equal(legacyFeatures[0].kind, "category");
assert.equal(legacyFeatures[0].value, "30–45 hours");
assert.equal(typedFeatures[0].kind, "range");
assert.equal(scoreProfiles(legacyFeatures, typedFeatures).coverage, 0, "Never compare a legacy band to an interval using arbitrary categorical distance");
console.log("PASS: authored typed reunion/schedule pipeline, refusal/unconfirmed gates and legacy definition-aware matching");
