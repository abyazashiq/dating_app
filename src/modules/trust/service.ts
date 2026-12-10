import "server-only";
import type { Actor } from "@/src/contracts";
import { AppError } from "@/src/core/errors";
import { trustRpc, ownTrustSettings, exportOwnData } from "./repository";
import type { ReportInput, ModerationInput } from "./types";

export function requireModerator(actor: Actor) {
  if (!["moderator", "admin"].includes(actor.role)) throw new AppError("FORBIDDEN", "Moderator access is required.", 403);
}
export const getSettings = (actor: Actor) => ownTrustSettings(actor.id);
export async function getOwnExport(actor: Actor) {
  const data = await exportOwnData(actor.id);
  const requestId = await trustRpc<string>("trust_record_export");
  return { ...data, requestId };
}
export const updateSettings = (input: { notificationsEnabled: boolean; focusMode: boolean; pauseDiscovery: boolean }) =>
  trustRpc("trust_update_settings", { p_notifications: input.notificationsEnabled, p_focus: input.focusMode, p_pause: input.pauseDiscovery });
export async function blockUser(targetId: string) {
  const id = await trustRpc<string>("trust_block", { p_target: targetId });
  return { id, blocked: true, lifecycle: "Credit release and connection closure await the integration outbox consumer." };
}
export const unblockUser = (targetId: string) => trustRpc<boolean>("trust_unblock", { p_target: targetId });
export async function reportUser(input: ReportInput) {
  const id = await trustRpc<string>("trust_report", {
    p_target: input.targetId, p_category: input.category, p_notes: input.notes, p_evidence: input.evidence,
  });
  return { id, status: "open" };
}
export async function getReports(actor: Actor) {
  requireModerator(actor);
  return trustRpc<Array<{ id: string; target_id: string | null; category: string; notes: string; evidence: string; status: string; severity: string; version: number; created_at: string }>>("trust_report_queue");
}
export async function moderate(actor: Actor, input: ModerationInput) {
  requireModerator(actor);
  return trustRpc("trust_moderate", { p_report: input.reportId, p_action: input.action, p_reason: input.reason, p_version: input.version });
}
export async function pairAllowed(a: string, b: string) {
  return trustRpc<boolean>("trust_pair_allowed", { p_a: a, p_b: b });
}
