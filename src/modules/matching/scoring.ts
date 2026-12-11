import type { MatchingFeature, MatchResult } from "./types";
import type { FeatureDefinition, FeatureState } from "@/src/modules/assessment";
import { getFeatureDefinition } from "@/src/modules/assessment";
import { accepts } from "./comparators";

/** Pure adapter shared by live computation and offline fixture validation. */
export function toMatchingFeatures(states: FeatureState[], definitions: readonly FeatureDefinition[]): MatchingFeature[] {
  const byId = new Map(definitions.map(d => [d.id, d]));
  return states.flatMap(state => {
    const current = byId.get(state.featureId);
    if (!current || !["scored", "gating"].includes(current.role)) return [];
    // Profile revision is NOT the feature definition version. Old categorical
    // answers keep their old semantics; unknown versions cannot be reinterpreted.
    const version = state.valueDefinitionVersion ?? 2;
    const definition = current.version === version ? current : getFeatureDefinition(state.featureId, version);
    if (!definition || !["scored", "gating"].includes(definition.role)) return [];
    return [{
      id: state.featureId, domain: definition.domain, dimension: definition.dimension,
      kind: definition.kind, value: state.conflict ? null : state.value,
      importance: state.importance, acceptablePartner: state.acceptablePartner,
      nonNegotiable: state.nonNegotiable, confirmed: state.confirmed,
      visibility: state.visibility, sensitivity: definition.sensitivity,
    }];
  });
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const scoringModel = { version: "mutual-v4", coreDomainTarget: 5, comparableFeaturesPerDomain: 2 } as const;
function compare(own: MatchingFeature, other: MatchingFeature): { fit: number; known: boolean; hard: boolean } {
  if (own.value == null || other.value == null) return { fit: 0, known: false, hard: false };
  const accepted = accepts(own.acceptablePartner, other.value);
  // Invalid/unknown declared conditions cannot silently fall back to similarity.
  if (own.acceptablePartner && accepted === undefined) return { fit: 0, known: false, hard: false };
  if (accepted !== undefined) return { fit: accepted ? 1 : 0, known: true, hard: !accepted && own.confirmed && own.nonNegotiable };
  if (own.nonNegotiable && own.confirmed) return { fit: 0, known: false, hard: false };
  if (own.kind !== other.kind) return { fit: 0, known: false, hard: false };
  if (own.sensitivity !== "ordinary") return { fit: 0, known: false, hard: false };
  if (own.kind === "ordinal" && typeof own.value === "number" && typeof other.value === "number" &&
      Number.isFinite(own.value) && Number.isFinite(other.value) &&
      own.value >= 0 && own.value <= 1 && other.value >= 0 && other.value <= 1) {
    return { fit: 1 - clamp(Math.abs(own.value - other.value)), known: true, hard: false };
  }
  if (own.kind === "boolean" || own.kind === "category") {
    return { fit: own.value === other.value ? 1 : 0.5, known: true, hard: false };
  }
  // Different interests need not be a mismatch. Only explicit acceptance scores sets.
  return { fit: 0, known: false, hard: false };
}
export function scoreProfiles(a: MatchingFeature[], b: MatchingFeature[], feasibility = 1): MatchResult {
  const mapB = new Map(b.map(x => [x.id, x]));
  const mapA = new Map(a.map(x => [x.id, x]));
  // A boundary declared by only B still requires clarification from A.
  const unionA = [...a, ...b.filter(x => !mapA.has(x.id)).map(x => ({
    ...x, value: null, importance: null, acceptablePartner: null, nonNegotiable: false, confirmed: false,
  }))];
  const dimensions = new Map<string, { sumA: number; sumB: number; weightA: number; weightB: number; known: number }>();
  let eligible = true, pending = false;
  let knownWeight = 0, missingPriorityWeight = 0;
  const unresolved: string[] = [], reasons = new Set<string>();
  for (const f of unionA) {
    const other = mapB.get(f.id);
    if (f.sensitivity === "restricted") {
      // Never rank sensitive identity/belief data. An explicitly chosen hard
      // acceptance boundary still cannot silently pass or be overridden.
      const ownHard = f.nonNegotiable && f.confirmed;
      const otherHard = other?.nonNegotiable && other.confirmed;
      if (ownHard || otherHard) {
        if (!other || f.value == null || other.value == null) pending = true;
        else {
          const ab = compare(f, other), ba = compare(other, f);
          if (ab.hard || ba.hard) eligible = false;
          if ((ownHard && !ab.known) || (otherHard && !ba.known)) pending = true;
        }
      }
      continue;
    }
    if (f.value == null || other?.value == null) {
      if ((f.nonNegotiable && f.confirmed) || (other?.nonNegotiable && other.confirmed)) pending = true;
      unresolved.push(f.dimension);
      missingPriorityWeight += Math.max((f.importance ?? 0) >= .75 ? f.importance! : 0,
        (other?.importance ?? 0) >= .75 ? other!.importance! : 0);
      continue;
    }
    const ab = compare(f, other), ba = compare(other, f);
    if (ab.hard || ba.hard) eligible = false;
    if ((!ab.known && f.nonNegotiable && f.confirmed) || (!ba.known && other.nonNegotiable && other.confirmed)) pending = true;
    if (!ab.known || !ba.known ||
        (f.sensitivity !== "ordinary" && (f.importance === null || other.importance === null))) {
      unresolved.push(f.dimension);
      missingPriorityWeight += Math.max((f.importance ?? 0) >= .75 ? f.importance! : 0,
        (other.importance ?? 0) >= .75 ? other.importance! : 0);
      continue;
    }
    const dkey = `${f.domain}:${f.dimension}`;
    const d = dimensions.get(dkey) ?? { sumA: 0, sumB: 0, weightA: 0, weightB: 0, known: 0 };
    const wa = f.importance ?? .5, wb = other.importance ?? .5; // null defaults only ordinary here
    d.sumA += ab.fit * wa; d.sumB += ba.fit * wb; d.weightA += wa; d.weightB += wb; d.known++;
    knownWeight += (wa + wb) / 2;
    if (ab.fit >= .75 && ba.fit >= .75 && f.visibility === "shareable" && other.visibility === "shareable" && f.sensitivity === "ordinary" && other.sensitivity === "ordinary") {
      reasons.add(f.domain);
    }
    dimensions.set(dkey, d);
  }
  // Normalize dimensions within domains, then domains, to avoid dense-topic dominance.
  const domains = new Map<string, { a: number; b: number; countA: number; countB: number; known: number }>();
  for (const [key, d] of dimensions) {
    const domain = key.split(":")[0], current = domains.get(domain) ?? { a: 0, b: 0, countA: 0, countB: 0, known: 0 };
    current.a += d.weightA ? d.sumA / d.weightA : 0;
    current.b += d.weightB ? d.sumB / d.weightB : 0;
    current.countA += d.weightA > 0 ? 1 : 0; current.countB += d.weightB > 0 ? 1 : 0;
    current.known += d.known;
    domains.set(domain, current);
  }
  const count = domains.size || 1;
  let sa = 0, sb = 0, coreCoverage = 0;
  for (const d of domains.values()) {
    // A zero priority is explicit indifference, unlike an unknown/null priority.
    sa += (d.countA ? d.a / d.countA : 1) / count;
    sb += (d.countB ? d.b / d.countB : 1) / count;
    coreCoverage += Math.min(1, d.known / scoringModel.comparableFeaturesPerDomain);
  }
  // Unasked optional fields never become zero fit merely because one person
  // completed more chapters. Coverage instead measures shared core breadth and
  // unresolved explicitly high-priority gaps. It is not psychological accuracy.
  const priorityCoverage = knownWeight + missingPriorityWeight > 0 ? knownWeight / (knownWeight + missingPriorityWeight) : 1;
  const coverage = Math.min(1, coreCoverage / scoringModel.coreDomainTarget) * priorityCoverage;
  const mutual = sa + sb ? 2 * sa * sb / (sa + sb) : 0;
  return { eligible: eligible && !pending, pending, directionalA: sa, directionalB: sb, mutual,
    coverage, feasibility: clamp(feasibility), rank: .7 * mutual + .2 * clamp(feasibility) + .1 * coverage,
    reasons: [...reasons], unresolved: [...new Set(unresolved)] };
}
