import { featureDefinitions, formatFeatureValue, initialAssessment, macroDomains, validateAcceptance, validateFeatureValue } from "@/src/modules/assessment";
import type { AssessmentSnapshot, Attribute, Correction, Evidence, FeatureDefinition, FeatureState } from "@/src/modules/assessment";
import type { ReflectionCard } from "./types";

const attributes: Attribute[] = ["value", "importance", "flexibility", "acceptablePartner", "certainty"];
const stable = (value: unknown) => JSON.stringify(value);
function describeChoice(state: FeatureState): string {
  const definition = featureDefinitions.find(feature => feature.id === state.featureId)!;
  if (state.conflict) return `Your choices about ${definition.reflectionContext} need clarification.`;
  if (state.featureId === "rel.intent.objective") {
    const value = String(state.value);
    return value === "Still deciding" ? "You are still deciding what kind of relationship you want."
      : `You are currently looking for ${value.charAt(0).toLowerCase()}${value.slice(1)}.`;
  }
  if (state.featureId === "rel.structure.preferred_structure") return `Your preferred relationship arrangement is “${String(state.value)}”.`;
  if (state.featureId === "rel.children.child_intent") return `Asked whether you want to raise children, you chose “${String(state.value)}”.`;
  return `For ${definition.reflectionContext}, you chose “${formatFeatureValue(state.value)}”${definition.unit ? ` (${definition.unit})` : ""}.`;
}
/** Coverage is a heuristic, not a probability of accuracy. Repeated question versions are correlated. */
export function aggregateFeature(definition: FeatureDefinition, evidence: Evidence[], corrections: Correction[], version: number, now: string): FeatureState {
  const relevant = evidence.filter(item => {
    if (!item.active || item.featureId !== definition.id || (definition.elicitation === "direct_only" && item.source !== "direct")) return false;
    try {
      if (item.attribute === "value") validateFeatureValue(definition, item.observation, item.definitionVersion ?? (typeof item.observation === "string" ? 2 : definition.version));
      else if (item.attribute === "acceptablePartner") validateAcceptance(definition, item.observation);
      else if (typeof item.observation !== "number" || !Number.isFinite(item.observation) || item.observation < 0 || item.observation > 1) return false;
      return item.weight > 0 && item.weight <= 1;
    } catch { return false; }
  });
  const state: FeatureState = {
    featureId: definition.id, version, value: null, importance: null, flexibility: null, acceptablePartner: null,
    certainty: null, evidenceStrength: 0, source: "inferred", evidenceIds: [], context: {},
    visibility: "private", confirmed: false, nonNegotiable: false, updatedAt: now, conflict: false,
  };
  for (const attribute of attributes) {
    const correction = corrections.filter(item => item.featureId === definition.id && item.attribute === attribute)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    if (correction) {
      Object.assign(state, { [attribute]: correction.action === "remove" ? null : correction.value });
      if (attribute === "value") {
        state.confirmed = correction.action !== "remove";
        state.source = correction.action === "confirm" ? "confirmed" : "corrected";
        state.visibility = correction.visibility;
        state.nonNegotiable = correction.action !== "remove" && correction.nonNegotiable;
       state.context = { note: correction.note, suppressed: correction.action === "remove" };
       state.valueDefinitionVersion = correction.definitionVersion ?? 2;
      }
      continue;
    }
    // Non-value attributes are never inferred from incidental behavior.
    let entries = relevant.filter(item => item.attribute === attribute && (attribute === "value" || item.source === "direct"));
    if (entries.some(item => item.source === "direct")) entries = entries.filter(item => item.source === "direct");
    // One contribution per question group, regardless of answer revisions.
    entries = [...new Map(entries.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map(item => [item.questionId, item])).values()];
    if (!entries.length) continue;
    state.evidenceIds.push(...entries.map(item => item.id));
    if (attribute === "value") {
      state.source = entries[0].source;
      state.valueDefinitionVersion = entries.at(-1)?.definitionVersion ?? 2;
      state.evidenceStrength = Math.min(1, entries.reduce((sum, item) => sum + item.weight, 0) / 2);
    }
    const contexts = new Set(entries.map(item => item.context));
    if (contexts.size > 1 && new Set(entries.map(item => stable(item.observation))).size > 1) {
      state.context[attribute] = entries.map(item => ({ context: item.context, value: item.observation }));
      state.conflict = true;
      continue;
    }
    // Mixed legacy categorical and typed numeric evidence is a clarification,
    // never an option-index conversion.
    const numeric = attribute !== "value" && attribute !== "acceptablePartner" || definition.kind === "ordinal";
    if (numeric && entries.every(item => typeof item.observation === "number")) {
      const weight = entries.reduce((sum, item) => sum + item.weight, 0);
      if (weight > 0) Object.assign(state, { [attribute]: entries.reduce((sum, item) => sum + Number(item.observation) * item.weight, 0) / weight });
    } else {
      const tallies = new Map<string, { value: unknown; weight: number }>();
      for (const entry of entries) {
        const key = stable(definition.kind === "set" && Array.isArray(entry.observation) ? [...entry.observation].sort() : entry.observation);
        tallies.set(key, { value: entry.observation, weight: (tallies.get(key)?.weight ?? 0) + entry.weight });
      }
      const ranked = [...tallies.values()].sort((a, b) => b.weight - a.weight);
      const total = ranked.reduce((sum, item) => sum + item.weight, 0);
      if (ranked[0] && total > 0 && ranked[0].weight / total >= 0.65) Object.assign(state, { [attribute]: ranked[0].value });
      else state.conflict = true;
    }
  }
  if (state.confirmed && state.value !== null) state.evidenceStrength = Math.max(state.evidenceStrength, 0.5);
  if (state.acceptablePartner === null) state.nonNegotiable = false;
  return state;
}
/** Version is the enclosing profile revision; updatedAt is last state-content change. */
export function retainStateTimestamp(state: FeatureState, previous?: FeatureState): FeatureState {
  if (!previous) return state;
  const content = (value: FeatureState) => Object.fromEntries(Object.entries(value).filter(([key]) => key !== "version" && key !== "updatedAt"));
  // PostgreSQL jsonb does not retain object insertion order.
  const canonical = (value: unknown): unknown => Array.isArray(value) ? value.map(canonical)
    : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, canonical(item)]))
    : value;
  return stable(canonical(content(state))) === stable(canonical(content(previous))) ? { ...state, updatedAt: previous.updatedAt } : state;
}
export function aggregateProfile(evidence: Evidence[], corrections: Correction[], version: number, now: string, previous: FeatureState[] = []): FeatureState[] {
  const touched = new Set([...evidence.filter(item => item.active).map(item => item.featureId), ...corrections.map(item => item.featureId)]);
  const prior = new Map(previous.map(state => [state.featureId, state]));
  return featureDefinitions.filter(definition => touched.has(definition.id)).map(definition =>
    retainStateTimestamp(aggregateFeature(definition, evidence, corrections, version, now), prior.get(definition.id)));
}
export function buildReflections(states: FeatureState[], profileVersion: number): ReflectionCard[] {
  return states.filter(state => state.value !== null || state.conflict).map(state => ({
    id: `reflection:${state.featureId}`, profileVersion, featureRefs: [state.featureId], evidenceRefs: state.evidenceIds,
    sentence: describeChoice(state),
    explanation: featureDefinitions.find(feature => feature.id === state.featureId)!.description,
    uncertainty: state.conflict ? "Different contexts or answers are kept separate; no single position is assumed."
      : state.confirmed ? "You explicitly confirmed or corrected this choice." : "Your explicit choice is a starting point. A hypothetical moment is not assumed to describe every situation.",
    visibility: "private", confirmationState: state.confirmed ? "confirmed" : "unconfirmed", conflict: state.conflict,
  }));
}
export function profileCoverage(states: FeatureState[], consentPurposes: string[]) {
  const domains = [...new Set(featureDefinitions.map(feature => feature.domain))];
  return domains.map(domain => {
    const applicable = featureDefinitions.filter(feature => feature.domain === domain &&
      (!feature.consentPurpose || consentPurposes.includes(feature.consentPurpose)) && feature.role !== "context" && feature.role !== "explanation");
    const known = applicable.filter(feature => states.some(state => state.featureId === feature.id && state.value !== null && !state.conflict));
    const weight = (id: string) => states.find(state => state.featureId === id)?.importance ?? 0.5;
    const totalWeight = applicable.reduce((sum, feature) => sum + weight(feature.id), 0);
    const knownWeight = known.reduce((sum, feature) => sum + weight(feature.id), 0);
    return { domain, label: macroDomains.find(item => item.id === domain)!.label, applicable: applicable.length, known: known.length, weightedCoverage: totalWeight > 0 ? knownWeight / totalWeight : null,
      status: known.length >= Math.min(2, applicable.length) && applicable.length > 0 ? "A starting picture" : "Still learning" };
  });
}
export function assessmentReadiness(states: FeatureState[], consentPurposes: string[], snapshot?: AssessmentSnapshot) {
  const unsettled: Record<string, string[]> = {
    "rel.intent.objective": ["Still deciding"],
    "rel.structure.preferred_structure": ["Not sure yet", "Open to discussing arrangements"],
    "rel.children.child_intent": ["Undecided", "Possibly"],
  };
  const missingEssentials = featureDefinitions.filter(feature => feature.essential &&
    !states.some(state => state.featureId === feature.id && state.value !== null && state.confirmed && !state.conflict &&
      !(unsettled[feature.id] ?? []).includes(String(state.value)))).map(feature => feature.id);
  const coverage = profileCoverage(states, consentPurposes);
  const initial = initialAssessment(snapshot ?? { revision: 0, responses: [], corrections: [], consentPurposes });
  const coveredDomains = initial.areas.filter(area => area.completed === area.required).length;
  return { ready: missingEssentials.length === 0 && initial.complete, initial, missingEssentials, coveredDomains, coverage };
}

/** Review reminders only: never changes a value, confirmation or visibility. */
export function staleTimelineReviews(states: FeatureState[], today: string): string[] {
  return states.filter(state => {
    if (state.value === null || typeof state.value !== "object" || Array.isArray(state.value)) return false;
    const value = state.value as { earliest?: unknown; latest?: unknown };
    return (typeof value.latest === "string" && value.latest < today) ||
      (state.featureId === "practical.future.plan_review_date" && typeof value.earliest === "string" && value.earliest <= today);
  }).map(state => state.featureId);
}
