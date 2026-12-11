/**
 * Reviewed pair-safe projection, not a compatibility score. Never pass this input
 * to a client. Deliberately independent of inference and evolving registry types.
 * SQL authority: 20261211121800_pair_authorization.sql; parity tested by smoke.mjs.
 */
export type PairRelation = {
  ruleId: string;
  topicId: string;
  kind: "common_ground" | "complementary_interests" | "manageable_difference" | "unknown" | "practical";
};
export const relationRules = [
  { featureId: "life.leisure.interest_set", topicId: "creative_exchange", allowSet: true,
    values: ["Arts and making", "Sports and movement", "Books and ideas", "Food and exploring"] },
  { featureId: "life.routine.planning_style", topicId: "flexible_plans", allowSet: false,
    values: ["Plan in advance", "Have one anchor and leave room", "Decide on the day", "Keep it largely unplanned"] },
  { featureId: "practical.time.meeting_availability", topicId: "shared_time", allowSet: true,
    values: ["Weekday evenings", "Weekends", "Daytime on flexible days"] },
] as const;
export const unknownRelations: PairRelation[] = [{ ruleId: "fallback", topicId: "everyday", kind: "unknown" }];
type Position = Record<string, unknown>;
function sharedValues(state: Position | undefined, values: readonly string[], allowSet: boolean): string[] | undefined {
  if (!state || state.visibility !== "shareable" || state.confirmed !== true ||
    !["confirmed", "corrected"].includes(String(state.source)) || state.conflict !== false ||
    (state.context as Record<string, unknown> | undefined)?.suppressed === true) return;
  const selected = typeof state.value === "string" ? [state.value]
    : allowSet && Array.isArray(state.value) ? state.value : undefined;
  if (!selected || !selected.length || selected.length > values.length ||
    selected.some(value => typeof value !== "string" || !values.includes(value)) ||
    new Set(selected).size !== selected.length) return;
  return selected;
}
/** Only a confirmed/corrected, shareable *position* is used, never acceptance,
 * importance, flexibility, notes, inferred evidence, private fields or motivation.
 * A manageable_difference means a neutral planning experiment, NOT proven tolerance.
 */
export function safePairRelations(
  a: Record<string, Position>, b: Record<string, Position>, consentA: boolean, consentB: boolean,
): PairRelation[] {
  if (!consentA || !consentB) return structuredClone(unknownRelations);
  const result: PairRelation[] = [];
  for (const rule of relationRules) {
    const av = sharedValues(a[rule.featureId], rule.values, rule.allowSet), bv = sharedValues(b[rule.featureId], rule.values, rule.allowSet);
    if (!av || !bv) continue;
    let kind: PairRelation["kind"] | undefined;
    if (rule.featureId === "practical.time.meeting_availability") {
      if (av.some(value => bv.includes(value))) kind = "practical";
    } else if (av.some(value => bv.includes(value))) kind = "common_ground";
    else if (rule.featureId === "life.leisure.interest_set") kind = "complementary_interests";
    else if ([av[0], bv[0]].every(value => ["Plan in advance", "Have one anchor and leave room"].includes(value))) kind = "manageable_difference";
    if (kind) result.push({ ruleId: rule.featureId, topicId: rule.topicId, kind });
  }
  return result.length ? result : structuredClone(unknownRelations);
}
