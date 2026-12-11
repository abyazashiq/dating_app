import type { MatchingFeature } from "./types";

export type FeasibilityResult = { score: number; eligible: boolean; pending: boolean; unresolved: string[] };
const predictableWindows: Record<string, readonly string[]> = {
  "Weekday evenings": ["weekday-evening"],
  Weekends: ["weekend-day", "weekend-evening"],
};

/**
 * Version practical-v1: controlled factual bands, not a distance between category
 * IDs. Flexible/variable windows remain unknown; own willingness to change never
 * supplies consent to an invented shared calendar.
 */
export function practicalFeasibility(
  a: MatchingFeature[], b: MatchingFeature[], cityA: string, cityB: string,
): FeasibilityResult {
  const aTime = a.find(f => f.id === "practical.time.meeting_availability");
  const bTime = b.find(f => f.id === "practical.time.meeting_availability");
  const wa = typeof aTime?.value === "string" ? predictableWindows[aTime.value] : undefined;
  const wb = typeof bTime?.value === "string" ? predictableWindows[bTime.value] : undefined;
  const city = cityA === cityB ? 1 : .7; // SQL already requires both explicitly accepted cities.
  if (wa && wb && !wa.some(window => wb.includes(window))) {
    return { score: 0, eligible: false, pending: true, unresolved: ["meeting_schedule"] };
  }
  const schedule = wa && wb ? 1 : .5;
  return { score: .6 * city + .4 * schedule, eligible: true, pending: false,
    unresolved: wa && wb ? [] : ["meeting_schedule"] };
}
