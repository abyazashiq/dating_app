import assert from "node:assert/strict";
import { arrangementsSchema, emptyArrangements, type ArrangementDeclarations } from "./arrangements";
import { evaluateAccommodations } from "./arrangement-evaluation";
import { practicalFeasibility } from "./feasibility";
import { scoreProfiles, scoringModel } from "./scoring";
import type { MatchingFeature } from "./types";

function feature(id: string, value: unknown): MatchingFeature {
  return { id, value, domain: "D", dimension: id, kind: "category", importance: .5,
    acceptablePartner: null, nonNegotiable: false, confirmed: true, visibility: "private", sensitivity: "ordinary" };
}
const a = [
  feature("home.labour.chore_split", "Shared"),
  feature("career.dual.dual_career_priority", "Both"),
  feature("money.spending.saving_vs_spending", "Save"),
];
const b = a.map(f => ({ ...f, value: f.id.startsWith("money") ? "Spend" : f.value }));
const yes: ArrangementDeclarations = { schemaVersion: 1, household: ["equal_protected_careers"],
  finances: ["separate_discretionary_shared_bills"], relocation: [
    { cityId: "pune", earliest: "2027-01-01", latest: "2027-06-01" },
  ] };
const originalScores = scoreProfiles(a, b);
assert.equal(scoringModel.version, "mutual-v8");
assert.equal(evaluateAccommodations(a, b, yes, yes).household, "possible");
assert.equal(evaluateAccommodations(a, b, yes, yes).finances, "possible");
assert.equal(evaluateAccommodations(a, b, yes, yes).relocation, "possible");
for (const other of [undefined, emptyArrangements, { ...yes, household: [], finances: [], relocation: [] }]) {
  assert.deepEqual(evaluateAccommodations(a, b, yes, other).alternatives, []);
}
assert.deepEqual(evaluateAccommodations(a, b, yes, { ...yes, household: ["outsourced_protected_careers"],
  finances: ["joint_budget_personal_allowances"], relocation: [{ ...yes.relocation![0], cityId: "mumbai" }] }).alternatives, []);
assert.equal(evaluateAccommodations([], [], yes, yes).household, "unresolved", "Unknown career/household evidence is not inferred");
assert.equal(evaluateAccommodations(a, b, yes, { ...yes, relocation: [
  { cityId: "pune", earliest: "2028-01-01", latest: "2028-06-01" },
] }).relocation, "unresolved");
const hard: MatchingFeature[] = [...a, { ...feature("family.children.intention", "No"), nonNegotiable: true,
  acceptablePartner: { type: "set", values: ["No"] } }];
const partner = [...b, feature("family.children.intention", "Yes")];
assert.equal(evaluateAccommodations(hard, partner, yes, yes).blocked, true);
assert.equal(scoreProfiles(hard, partner).eligible, false);
assert.equal(evaluateAccommodations(hard, b, yes, yes).blocked, true, "Missing one-sided boundary evidence blocks");
const locationBoundary: MatchingFeature = { ...feature("geo.mobility.city_set", "bengaluru"),
  nonNegotiable: true, acceptablePartner: { type: "set", values: ["bengaluru"] } };
assert.equal(evaluateAccommodations([...a, locationBoundary], [...b, locationBoundary], yes, yes).relocation,
  "unresolved", "Current-position acceptance is not proof a hypothetical destination satisfies a hard condition");
assert.equal(practicalFeasibility(a, b, "bengaluru", "mumbai", yes, yes).eligible, true);
assert.equal(practicalFeasibility(a, b, "bengaluru", "mumbai", yes, emptyArrangements).eligible, false);
assert.equal(practicalFeasibility([...a, feature("geo.distance.distance_acceptance", "No")], b,
  "bengaluru", "mumbai", yes, yes).eligible, false);
const elapsed: ArrangementDeclarations = { ...yes, relocation: [
  { cityId: "pune", earliest: "2026-01-01", latest: "2026-12-11" },
] };
assert.equal(evaluateAccommodations(a, b, elapsed, elapsed, "2026-12-12").relocation, "unresolved");
assert.equal(practicalFeasibility(a, b, "bengaluru", "mumbai", elapsed, elapsed, "2026-12-12").eligible, false);
const partlyElapsed: ArrangementDeclarations = { ...yes, relocation: [
  { cityId: "pune", earliest: "2026-01-01", latest: "2027-01-01" },
] };
assert.ok(evaluateAccommodations(a, b, partlyElapsed, partlyElapsed, "2026-12-12")
  .alternatives.includes("relocation:pune:2026-12-12:2027-01-01"));
assert.equal(evaluateAccommodations(a, b, yes, yes, "2026-12-12").relocation, "possible");
assert.equal(evaluateAccommodations(a, b, yes, yes, "2026-02-30").relocation, "unresolved");
assert.deepEqual(scoreProfiles(a, b), originalScores, "Accommodations do not mutate features/scores");
assert.equal(scoreProfiles(a, b).reasons.length, 0, "Private alternative topics must not become public explanations");
for (const invalid of [
  { ...yes, household: ["invented"] }, { ...yes, finances: ["joint_budget_personal_allowances", "joint_budget_personal_allowances"] },
  { ...yes, condition: "run code" }, { ...yes, relocation: [{ cityId: "pune", earliest: "2027-02-30", latest: "2027-06-01" }] },
  { ...yes, relocation: [{ cityId: "pune", earliest: "2028-01-01", latest: "2027-01-01" }] },
]) assert.equal(arrangementsSchema.safeParse(invalid).success, false);
console.log("PASS arrangements: bilateral/one-sided/unknown/disjoint/boundary/privacy and bounded validation");
