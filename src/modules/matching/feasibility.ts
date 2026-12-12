import type { MatchingFeature } from "./types";
import { accepts, overlaps, stringSet, timeRange } from "./comparators";
import type { NumericRange } from "./comparators";
import type { ArrangementDeclarations } from "./arrangements";
import { evaluateAccommodations } from "./arrangement-evaluation";

export type FeasibilityResult = { score: number; eligible: boolean; pending: boolean; unresolved: string[]; arrangements?: string[] };
const predictableWindows: Record<string, readonly string[]> = {
  "Weekday evenings": ["weekday-evening"],
  Weekends: ["weekend-day", "weekend-evening"],
};
/** Typed reunion answers state explicit required arrangements, not hidden inference. */
function reunionWindow(feature: MatchingFeature | undefined): NumericRange | null {
  if (!feature) return null;
  if (feature.kind !== "conditional") return timeRange(feature.value);
  if (!feature.confirmed || !feature.value || typeof feature.value !== "object") return null;
  const condition = feature.value as { ruleId?: unknown; args?: Record<string, unknown> };
  if (!condition.args || typeof condition.args !== "object") return null;
  if (condition.ruleId === "firm_reunion_date") {
    return timeRange({ earliest: condition.args.date, latest: condition.args.date });
  }
  if (condition.ruleId === "target_reunion_window") return timeRange(condition.args);
  // A review cadence/no deadline alone does not supply a concrete reunion window.
  return null;
}

/**
 * Version practical-v2: controlled factual bands and actual typed intervals, not a distance between category
 * IDs. Flexible/variable windows remain unknown; own willingness to change never
 * supplies consent to an invented shared calendar.
 */
export function practicalFeasibility(
  a: MatchingFeature[], b: MatchingFeature[], cityA: string, cityB: string,
  declarationsA?: ArrangementDeclarations, declarationsB?: ArrangementDeclarations,
  evaluationDate = new Date().toISOString().slice(0, 10),
): FeasibilityResult {
  const aTime = a.find(f => f.id === "practical.time.meeting_availability");
  const bTime = b.find(f => f.id === "practical.time.meeting_availability");
  const wa = typeof aTime?.value === "string" ? predictableWindows[aTime.value] : undefined;
  const wb = typeof bTime?.value === "string" ? predictableWindows[bTime.value] : undefined;
  const sa = stringSet(aTime?.value), sb = stringSet(bTime?.value);
  const city = cityA === cityB ? 1 : .7; // SQL already requires both explicitly accepted cities.
  const windowsA = sa ?? wa, windowsB = sb ?? wb;
  if (windowsA && windowsB && !windowsA.some(window => windowsB.includes(window))) {
    return { score: 0, eligible: false, pending: true, unresolved: ["meeting_schedule"] };
  }
  const unresolved = windowsA && windowsB ? [] : ["meeting_schedule"];
  const accommodations = evaluateAccommodations(a, b, declarationsA, declarationsB, evaluationDate);
  const arrangements: string[] = [...accommodations.alternatives];
  if (cityA !== cityB) {
    const distanceA = a.find(f => f.id === "geo.distance.distance_acceptance");
    const distanceB = b.find(f => f.id === "geo.distance.distance_acceptance");
    if ((distanceA?.confirmed && distanceA.value === "No") || (distanceB?.confirmed && distanceB.value === "No")) {
      return { score: 0, eligible: false, pending: false, unresolved: ["distance_arrangement"] };
    }
    // A shared explicit destination AND overlapping moving window, never a
    // generic willingness to relocate. SQL reciprocal city filters still apply.
    if (accommodations.relocation === "possible") {
      const schedule = windowsA && windowsB ? 1 : .5;
      return { score: .6 * city + .4 * schedule, eligible: true, pending: false, unresolved, arrangements };
    }
    // Only actual explicit acceptance, not own relocation flexibility, permits distance.
    const distanceChoices = new Set(["Yes", "Only temporarily with a reunion plan"]);
    const permitsDistance = distanceA?.confirmed && distanceB?.confirmed &&
      typeof distanceA.value === "string" && distanceChoices.has(distanceA.value) &&
      typeof distanceB.value === "string" && distanceChoices.has(distanceB.value);
    const planA = a.find(f => f.id === "geo.distance.reunion_plan");
    const planB = b.find(f => f.id === "geo.distance.reunion_plan");
    const reunionA = reunionWindow(planA), reunionB = reunionWindow(planB);
    const allowsA = planA?.kind === "conditional" ? !!reunionA : accepts(planA?.acceptablePartner ?? null, planB?.value) === true;
    const allowsB = planB?.kind === "conditional" ? !!reunionB : accepts(planB?.acceptablePartner ?? null, planA?.value) === true;
    if (permitsDistance && reunionA && reunionB &&
        allowsA && allowsB) {
      if (!overlaps(reunionA, reunionB)) return { score: 0, eligible: false, pending: true, unresolved: ["reunion_window"] };
      arrangements.push("temporary_distance_with_shared_reunion_window");
    } else return { score: .6 * city, eligible: false, pending: true, unresolved: [...unresolved, "distance_arrangement"] };
  }
  const schedule = windowsA && windowsB ? 1 : .5;
  return { score: .6 * city + .4 * schedule, eligible: true, pending: false, unresolved, arrangements };
}
