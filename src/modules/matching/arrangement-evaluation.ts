import type { MatchingFeature } from "./types";
import { scoreProfiles } from "./scoring";
import { arrangementsSchema, type ArrangementDeclarations } from "./arrangements";

export type AccommodationResult = {
  household: "possible" | "unresolved"; finances: "possible" | "unresolved";
  relocation: "possible" | "unresolved"; blocked: boolean;
  /** SERVER ONLY: never put alternatives or these reasons in discovery/game prompts. */
  alternatives: string[];
};

/** No inference from own flexibility, no score changes, no partner mutation. */
export function evaluateAccommodations(
  a: MatchingFeature[], b: MatchingFeature[], own?: ArrangementDeclarations, other?: ArrangementDeclarations,
  evaluationDate = new Date().toISOString().slice(0, 10),
): AccommodationResult {
  const result: AccommodationResult = {
    household: "unresolved", finances: "unresolved", relocation: "unresolved", blocked: false, alternatives: [],
  };
  // Includes one-sided and restricted boundaries and missing hard-boundary evidence.
  if (!scoreProfiles(a, b).eligible) return { ...result, blocked: true };
  const pa = arrangementsSchema.safeParse(own), pb = arrangementsSchema.safeParse(other);
  if (!pa.success || !pb.success) return result;
  const known = (features: MatchingFeature[], id: string) =>
    features.some(f => f.id === id && f.confirmed && f.value != null);
  const bothKnow = (id: string) => known(a, id) && known(b, id);
  if (bothKnow("home.labour.chore_split") && bothKnow("career.dual.dual_career_priority")) {
    for (const plan of pa.data.household ?? []) if (pb.data.household?.includes(plan)) {
      result.household = "possible"; result.alternatives.push(`household:${plan}`);
    }
  }
  if (bothKnow("money.spending.saving_vs_spending")) {
    for (const plan of pa.data.finances ?? []) if (pb.data.finances?.includes(plan)) {
      result.finances = "possible"; result.alternatives.push(`finances:${plan}`);
    }
  }
  // Pair scoring checks actual current positions, not every consequence of a
  // hypothetical move. Until those conditions can be checked against a target,
  // do not let an alternative bypass a hard location/career requirement even
  // when the current positions satisfy it.
  const targetNeedsBoundaryCheck = [...a, ...b].some(f =>
    f.confirmed && f.nonNegotiable && (f.id.startsWith("geo.") || f.id.startsWith("career.")));
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(evaluationDate) &&
    Number.isFinite(Date.parse(`${evaluationDate}T00:00:00Z`)) &&
    new Date(`${evaluationDate}T00:00:00Z`).toISOString().slice(0, 10) === evaluationDate;
  for (const x of targetNeedsBoundaryCheck || !validDate ? [] : pa.data.relocation ?? []) for (const y of pb.data.relocation ?? []) {
    if (x.cityId === y.cityId && x.earliest <= y.latest && y.earliest <= x.latest &&
        x.latest >= evaluationDate && y.latest >= evaluationDate) {
      result.relocation = "possible";
      const start = [x.earliest, y.earliest, evaluationDate].sort().at(-1)!;
      result.alternatives.push(`relocation:${x.cityId}:${start}:${x.latest < y.latest ? x.latest : y.latest}`);
    }
  }
  return result;
}
