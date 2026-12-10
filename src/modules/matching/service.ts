import "server-only";
import type { Actor } from "@/src/contracts";
import { recomputeMatches } from "./recompute";
import * as repository from "./repository";
export { joinWaitlist, getRecommendations } from "./repository";
export { recomputeMatches } from "./recompute";
export async function refreshAvailability(actor: Actor) {
  await recomputeMatches(actor);
  return repository.refreshAvailability();
}
export async function refreshRecommendations(actor: Actor) {
  await recomputeMatches(actor);
  return repository.refreshRecommendations();
}
