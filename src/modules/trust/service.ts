import "server-only";
import type { Actor } from "@/src/contracts";
import { AppError } from "@/src/core/errors";
import { trustRpc, ownTrustSettings, exportOwnData } from "./repository";
import type { ReportInput, ModerationInput } from "./types";
import { z } from "zod";

export function requireModerator(actor: Actor) {
  if (!["moderator", "admin"].includes(actor.role)) throw new AppError("FORBIDDEN", "Moderator access is required.", 403);
}
export const listOwnTopics = () => trustRpc<Array<{ purpose: string; grantedAt: string; active: boolean }>>("privacy_own_topics");
export async function withdrawOwnTopic(input: unknown) {
  const { purpose } = z.object({ purpose: z.string().min(1).max(160) }).strict().parse(input);
  return trustRpc("privacy_withdraw_topic", { p_purpose: purpose });
}
export const getSettings = (actor: Actor) => ownTrustSettings(actor.id);
export const getPrivacyRequests = () => trustRpc<Array<{
  id: string; kind: string; status: string; last_error_code: string | null;
  created_at: string; next_attempt_at: string; completed_at: string | null;
}>>("privacy_own_requests");
export async function getDeletionJobs(actor: Actor, requestId?: string) {
  if (actor.role !== "admin") throw new AppError("FORBIDDEN", "Administrator access is required.", 403);
  return trustRpc<Array<{ id: string; status: string; attempts: number; lastError: string | null;
    createdAt: string; nextAttemptAt: string; missingScopes: string[]; uncertainUploads: number }>>("privacy_admin_deletions", { p_request: requestId ?? null });
}
export async function runPrivacyRetention(actor: Actor) {
  if (actor.role !== "admin") throw new AppError("FORBIDDEN", "Administrator access is required.", 403);
  return trustRpc("privacy_admin_retention");
}
export async function getOwnExport(actor: Actor) {
  if (!actor.id) throw new AppError("UNAUTHENTICATED", "Sign in to export your data.", 401);
  const data = await exportOwnData();
  const requestId = await trustRpc<string>("trust_record_export");
  return { ...data, requestId };
}
export const updateSettings = (input: { notificationsEnabled: boolean; focusMode: boolean; pauseDiscovery: boolean }) =>
  trustRpc("trust_update_settings", { p_notifications: input.notificationsEnabled, p_focus: input.focusMode, p_pause: input.pauseDiscovery });
export async function blockUser(targetId: string) {
  const id = await trustRpc<string>("trust_block", { p_target: targetId });
  return { id, blocked: true, lifecycle: "Pair connections closed, activities stopped and unconsumed reservations released atomically." };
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
  return trustRpc<Array<{ id: string; target_id: string | null; category: string; notes: string; evidence: string; status: string; severity: string; version: number; created_at: string;
    connections: Array<{ id: string; state: string; reporterCredit: string | null }> }>>("trust_moderation_cases");
}
export async function moderate(actor: Actor, input: ModerationInput) {
  requireModerator(actor);
  if (input.action === "restore_credit") {
    if (!input.connectionId) throw new AppError("INVALID_INPUT", "Select the reported connection for a credit restoration.", 400);
    return trustRpc("trust_restore_credit", { p_report: input.reportId, p_connection: input.connectionId, p_reason: input.reason, p_version: input.version });
  }
  return trustRpc("trust_moderate", { p_report: input.reportId, p_action: input.action, p_reason: input.reason, p_version: input.version });
}
export async function pairAllowed(a: string, b: string) {
  return trustRpc<boolean>("trust_pair_allowed", { p_a: a, p_b: b });
}
