import type { MatchingFeature, MatchResult } from "./types";

const clamp = (n: number) => Math.max(0, Math.min(1, n));
function compare(own: MatchingFeature, other: MatchingFeature): { fit: number; known: boolean; hard: boolean } {
  if (own.value == null || other.value == null) return { fit: 0, known: false, hard: false };
  const acceptance = own.acceptablePartner;
  let accepted: boolean | undefined;
  if (acceptance?.type === "any") accepted = true;
  if (acceptance?.type === "set") {
    accepted = Array.isArray(other.value)
      ? other.value.every(x => typeof x === "string" && acceptance.values.includes(x))
      : typeof other.value === "string" && acceptance.values.includes(other.value);
  }
  if (acceptance?.type === "range" && typeof other.value === "number") {
    accepted = other.value >= acceptance.min && other.value <= acceptance.max;
  }
  // Conditions require a separate allowlisted feasibility evaluator, never eval().
  if (acceptance?.type === "conditional") return { fit: 0, known: false, hard: false };
  if (accepted !== undefined) return { fit: accepted ? 1 : 0, known: true, hard: !accepted && own.confirmed && own.nonNegotiable };
  if (own.nonNegotiable && own.confirmed) return { fit: 0, known: false, hard: false };
  if (own.sensitivity !== "ordinary") return { fit: 0, known: false, hard: false };
  if (own.kind === "ordinal" && typeof own.value === "number" && typeof other.value === "number") {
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
  const dimensions = new Map<string, { sumA: number; sumB: number; weightA: number; weightB: number; known: number; total: number }>();
  let eligible = true, pending = false;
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
    if (f.sensitivity !== "ordinary" && (f.value == null || other?.value == null)) {
      if ((f.nonNegotiable && f.confirmed) || (other?.nonNegotiable && other.confirmed)) pending = true;
      continue;
    }
    const dkey = `${f.domain}:${f.dimension}`;
    const d = dimensions.get(dkey) ?? { sumA: 0, sumB: 0, weightA: 0, weightB: 0, known: 0, total: 0 };
    d.total++;
    if (!other) {
      if (f.nonNegotiable && f.confirmed) pending = true;
      dimensions.set(dkey, d); continue;
    }
    const ab = compare(f, other), ba = compare(other, f);
    if (ab.hard || ba.hard) eligible = false;
    if ((!ab.known && f.nonNegotiable && f.confirmed) || (!ba.known && other.nonNegotiable && other.confirmed)) pending = true;
    if (ab.known && ba.known) {
      const wa = f.importance ?? 0.5, wb = other.importance ?? 0.5;
      d.sumA += ab.fit * wa; d.sumB += ba.fit * wb; d.weightA += wa; d.weightB += wb; d.known++;
      if (ab.fit >= .75 && ba.fit >= .75 && f.visibility === "shareable" && other.visibility === "shareable" && f.sensitivity === "ordinary" && other.sensitivity === "ordinary") {
        reasons.add(f.domain);
      }
    } else unresolved.push(f.dimension);
    dimensions.set(dkey, d);
  }
  // Normalize dimensions within domains, then domains, to avoid dense-topic dominance.
  const domains = new Map<string, { a: number; b: number; coverage: number; count: number }>();
  for (const [key, d] of dimensions) {
    const domain = key.split(":")[0], current = domains.get(domain) ?? { a: 0, b: 0, coverage: 0, count: 0 };
    current.a += d.weightA ? d.sumA / d.weightA : 0;
    current.b += d.weightB ? d.sumB / d.weightB : 0;
    current.coverage += d.total ? d.known / d.total : 0; current.count++;
    domains.set(domain, current);
  }
  const count = domains.size || 1;
  let sa = 0, sb = 0, coverage = 0;
  for (const d of domains.values()) { sa += d.a / d.count / count; sb += d.b / d.count / count; coverage += d.coverage / d.count / count; }
  const mutual = sa + sb ? 2 * sa * sb / (sa + sb) : 0;
  return { eligible: eligible && !pending, pending, directionalA: sa, directionalB: sb, mutual,
    coverage, feasibility: clamp(feasibility), rank: .7 * mutual + .2 * clamp(feasibility) + .1 * coverage,
    reasons: [...reasons], unresolved: [...new Set(unresolved)] };
}
