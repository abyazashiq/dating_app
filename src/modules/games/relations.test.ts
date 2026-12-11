import assert from "node:assert/strict";
import { featureDefinitions } from "@/src/modules/assessment";
import { relationRules, safePairRelations, unknownRelations } from "./relations";

for (const rule of relationRules) {
  const definition = featureDefinitions.find(item => item.id === rule.featureId);
  assert.equal(definition?.sensitivity, "ordinary", "whitelist must remain ordinary under registry changes");
  for (const value of rule.values) assert.ok(definition?.options.includes(value), "reviewed legacy categorical choices must still exist");
}
const shared = (value: string) => ({ value, source: "confirmed", confirmed: true, conflict: false, visibility: "shareable", context: {} });
const leisure = relationRules[0].featureId;
const a = { [leisure]: shared("Arts and making") };
const b = { [leisure]: shared("Books and ideas") };
assert.equal(safePairRelations(a, b, true, true)[0].kind, "complementary_interests");
assert.equal(safePairRelations(a, a, true, true)[0].kind, "common_ground");
for (const consents of [[false, false], [false, true], [true, false]]) {
  assert.deepEqual(safePairRelations(a, b, consents[0], consents[1]), unknownRelations);
}
for (const patch of [
  { visibility: "private" }, { source: "inferred" }, { confirmed: false },
  { conflict: true }, { context: { suppressed: true } }, { value: "unreviewed" },
  { value: { type: "set", values: ["Arts and making"] } },
]) assert.deepEqual(safePairRelations(a, { [leisure]: { ...b[leisure], ...patch } }, true, true), unknownRelations);
const before = safePairRelations(a, b, true, true);
const mutatePrivate = (positions: typeof a) => ({
  ...positions,
  [leisure]: { ...positions[leisure], importance: 0, flexibility: 1, acceptablePartner: { type: "any" }, context: { note: "private prose" }, evidenceIds: ["secret"] },
  "world.belief.self_declared_belief": shared("private restricted stance"),
});
assert.deepEqual(safePairRelations(mutatePrivate(a), mutatePrivate(b), true, true), before);
const planning = relationRules[1].featureId, time = relationRules[2].featureId;
assert.equal(safePairRelations({ [planning]: shared("Plan in advance") }, { [planning]: shared("Have one anchor and leave room") }, true, true)[0].kind, "manageable_difference");
assert.deepEqual(safePairRelations({ [planning]: shared("Plan in advance") }, { [planning]: shared("Keep it largely unplanned") }, true, true), unknownRelations);
assert.equal(safePairRelations({ [time]: shared("Weekends") }, { [time]: shared("Weekends") }, true, true)[0].kind, "practical");
assert.deepEqual(safePairRelations({ [time]: shared("Weekends") }, { [time]: shared("Weekday evenings") }, true, true), unknownRelations);
console.log("PASS: bounded relation rules; explicit bilateral sharing; unknown/typed fallback; private mutation invariance.");
