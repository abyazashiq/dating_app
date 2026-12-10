import "server-only";
import type { Actor } from "@/src/contracts";
import { AppError } from "@/src/core/errors";
import { ownConsent, researchRpc } from "./repository";
import type { ResearchDashboard } from "./types";

function staff(actor: Actor) {
  if (!["moderator", "admin"].includes(actor.role)) throw new AppError("FORBIDDEN", "Moderator access is required.", 403);
}
export const getResearchConsent = (actor: Actor) => ownConsent(actor.id);
export const setResearchConsent = (active: boolean, version: string) => researchRpc("research_set_consent", { p_active: active, p_version: version });
export const recordOutcome = (outcome: string) => researchRpc("research_record_outcome", { p_outcome: outcome });
export async function getResearchDashboard(actor: Actor) {
  staff(actor);
  return researchRpc<ResearchDashboard>("research_dashboard");
}
export async function releaseResearchDashboard(actor: Actor) {
  staff(actor);
  return researchRpc<ResearchDashboard>("research_release");
}
export async function getOperationalMetrics(actor: Actor) {
  staff(actor);
  return researchRpc<Record<string, string | number | boolean | null>>("research_operational_metrics");
}
