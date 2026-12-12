import { featureDefinitions } from "@/src/modules/assessment";
import type { Correction, Evidence, FeatureState } from "@/src/modules/assessment";
import { aggregateFeature, retainStateTimestamp } from "./aggregate";

/** Full replacement payload, but only affected keys invoke aggregation. */
export function aggregateIncremental(
  evidence: Evidence[], corrections: Correction[], previous: FeatureState[], affected: ReadonlySet<string>,
  version: number, now: string, aggregate: typeof aggregateFeature = aggregateFeature,
): FeatureState[] {
  const prior = new Map(previous.map(state => [state.featureId, state]));
  const evidenceByFeature = Map.groupBy(evidence.filter(item => item.active), item => item.featureId);
  const correctionsByFeature = Map.groupBy(corrections, item => item.featureId);
  return featureDefinitions.flatMap(definition => {
    const entries = evidenceByFeature.get(definition.id) ?? [];
    const overrides = correctionsByFeature.get(definition.id) ?? [];
    if (!entries.length && !overrides.length) return [];
    const old = prior.get(definition.id);
    if (!affected.has(definition.id) && old) return [{ ...old, version }];
    return [retainStateTimestamp(aggregate(definition, entries, overrides, version, now), old)];
  });
}
