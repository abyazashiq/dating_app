import assert from "node:assert/strict";
import { scoreProfiles } from "../src/modules/matching/scoring";
import type { MatchingFeature } from "../src/modules/matching/types";
import { practicalFeasibility } from "../src/modules/matching/feasibility";

const feature = (patch: Partial<MatchingFeature> = {}): MatchingFeature => ({
  id: "life.routine.planning_style", domain: "life", dimension: "routine",
  kind: "ordinal", value: .7, importance: .8,
  acceptablePartner: { type: "range", min: .4, max: 1 },
  nonNegotiable: false, confirmed: true, visibility: "private", sensitivity: "ordinary", ...patch,
});
const aligned = scoreProfiles([feature()], [feature()]);
assert.equal(aligned.mutual, 1);
assert.deepEqual(aligned.reasons, [], "Private state cannot create public reasons");
assert.equal(scoreProfiles([feature({ nonNegotiable: true })], [feature({ value: .1 })]).eligible, false);
assert.equal(scoreProfiles([], [feature({ nonNegotiable: true })]).pending, true, "One-sided missing boundary stays pending");
assert.equal(scoreProfiles([], [feature({ sensitivity: "personal", nonNegotiable: true })]).pending, true, "Personal hard boundary requires clarification");
assert.equal(scoreProfiles([feature({ value: null })], [feature()]).coverage, 0);
assert.equal(scoreProfiles([feature({ sensitivity: "restricted" })], [feature()]).coverage, 0);
assert.equal(scoreProfiles([feature({ sensitivity: "restricted", nonNegotiable: true })],
  [feature({ sensitivity: "restricted", value: .1 })]).eligible, false, "Restricted hard acceptance is a gate, never a rank score");
assert.equal(scoreProfiles([feature({ kind: "set", value: ["painting"], acceptablePartner: null })],
  [feature({ kind: "set", value: ["hiking"], acceptablePartner: null })]).coverage, 0, "Complementary interests are not scored as incompatibility");
assert.equal(practicalFeasibility(
  [feature({ id: "practical.time.meeting_availability", value: "Weekday evenings" })],
  [feature({ id: "practical.time.meeting_availability", value: "Weekends" })], "bengaluru", "bengaluru").eligible, false);
assert.equal(practicalFeasibility([], [], "bengaluru", "bengaluru").unresolved[0], "meeting_schedule");
const core = Array.from({ length: 10 }, (_, i) => feature({
  id: `core.${i}`, domain: `domain-${Math.floor(i / 2)}`, dimension: `dimension-${i}`,
}));
const sparse = scoreProfiles(core, [...core, feature({ id: "optional.extra", domain: "new-domain", dimension: "new-dimension", importance: null })]);
assert.equal(sparse.mutual, 1, "Unknown optional answers are not zero fit");
assert.equal(sparse.coverage, 1, "Extra chapters completed by one person must not make a ready counterpart incomplete");
assert.equal(scoreProfiles(
  [feature({ value: .1, importance: 0, acceptablePartner: null })],
  [feature({ value: .9, acceptablePartner: { type: "any" } })],
).directionalA, 1, "Explicit zero importance is indifference, not an unknown or a penalty");
console.log("PASS: mutual fit, private reason suppression, hard boundaries, unknowns, restricted exclusions, complementary interests");
