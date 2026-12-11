import assert from "node:assert/strict";
import { scoreProfiles } from "../src/modules/matching/scoring";
import type { MatchingFeature } from "../src/modules/matching/types";
import { practicalFeasibility } from "../src/modules/matching/feasibility";
import { accepts, timeRange } from "../src/modules/matching/comparators";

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
assert.equal(accepts({ type: "set", values: ["painting"] }, []), undefined, "Empty sets are unknown, not vacuous permission");
assert.equal(accepts({ type: "set", values: [] }, "painting"), false, "Explicitly accepting no positions is rejection, not missing data");
assert.equal(accepts({ type: "set", values: [] }, { earliest: "2027-01-01", latest: "2027-06-01" }), false);
assert.equal(scoreProfiles([feature({ kind: "category", value: "painting", nonNegotiable: true, acceptablePartner: { type: "set", values: [] } })],
  [feature({ kind: "category", value: "painting" })]).eligible, false);
assert.equal(accepts({ type: "range", min: 2, max: 5 }, { min: 3, max: 4 }), true);
assert.equal(accepts({ type: "range", min: 2, max: 5 }, { min: 3, max: 7 }), false, "A partial overlap is not permission for a whole range");
assert.equal(accepts({ type: "conditional", ruleId: "set_overlap", args: { values: ["hiking"] } }, ["painting", "hiking"]), true);
assert.equal(accepts({ type: "conditional", ruleId: "range_overlap", args: { min: 2, max: 5 } }, { min: 5, max: 6 }), true);
const window = { earliest: "2027-01-01", latest: "2027-06-30" };
assert.equal(accepts({ type: "conditional", ruleId: "timeline_overlap", args: window },
  { earliest: "2027-03-01", latest: "2027-09-30" }), true);
assert.equal(accepts({ type: "conditional", ruleId: "timeline_overlap", args: window },
  { earliest: "2028-01-01", latest: "2028-09-30" }), false);
assert.equal(timeRange({ earliest: "2027-02-30", latest: "2027-06-30" }), null);
assert.equal(timeRange({ earliest: "2027-01-01" }), null, "Open-ended dates need clarification");
assert.equal(accepts({ type: "conditional", ruleId: "arbitrary_sql", args: {} }, window), undefined);
assert.equal(scoreProfiles([feature({ kind: "timeline", value: window, nonNegotiable: true,
  acceptablePartner: { type: "conditional", ruleId: "timeline_overlap", args: window } })],
  [feature({ kind: "timeline", value: { earliest: "2028-01-01", latest: "2028-02-01" } })]).eligible, false);
assert.equal(scoreProfiles([feature({ nonNegotiable: true, acceptablePartner: {
  type: "conditional", ruleId: "unknown", args: {},
} })], [feature()]).pending, true, "Unsupported hard condition remains pending");
const availability = (values: string[]) => feature({ id: "practical.time.meeting_availability", kind: "set", value: values });
assert.equal(practicalFeasibility([availability(["weekend-day"])],
  [availability(["weekday-evening"])], "bengaluru", "bengaluru").pending, true);
assert.equal(practicalFeasibility([availability(["weekend-day"])],
  [availability(["weekend-day"])], "bengaluru", "bengaluru").eligible, true);
console.log("PASS: typed ranges/sets/timelines, allowlisted conditions, invalid dates and practical overlap");
const noDistance = feature({ id: "geo.distance.distance_acceptance", value: "No", confirmed: true });
assert.equal(practicalFeasibility([noDistance], [], "bengaluru", "kolkata").eligible, false, "Accepted cities are not permission for a distance relationship");
assert.equal(practicalFeasibility([], [], "bengaluru", "kolkata").pending, true, "Unknown distance arrangement requires clarification");
const distance = feature({ id: "geo.distance.distance_acceptance", value: "Only temporarily with a reunion plan", confirmed: true });
const reunion = feature({ id: "geo.distance.reunion_plan", kind: "timeline", value: window,
  acceptablePartner: { type: "conditional", ruleId: "timeline_overlap", args: window } });
assert.equal(practicalFeasibility([distance, reunion], [distance, reunion], "bengaluru", "kolkata").eligible, true);
assert.equal(practicalFeasibility([distance, { ...reunion, acceptablePartner: null }], [distance, reunion],
  "bengaluru", "kolkata").pending, true, "Factual overlap is not bilateral arrangement acceptance");
