import "server-only";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";
import type { FunctionCall } from "@/src/core/database-types";

export async function trustRpc<T = unknown>(...[name, args]: FunctionCall): Promise<T> {
  const db = await createClient();
  const { data, error } = await db.rpc(name, args);
  if (error) {
    if (error.code === "42501") throw new AppError("FORBIDDEN", "You do not have permission for this action.", 403);
    if (error.code === "40001") throw new AppError("VERSION_CONFLICT", "This case changed. Reload before acting.", 409);
    if (error.code === "22023" || error.code === "23514") throw new AppError("INVALID_INPUT", "Check the target and supplied fields.", 400);
    if (error.code === "54000") throw new AppError("RATE_LIMITED", "Please wait before trying this action again.", 429);
    throw new AppError("DEPENDENCY_UNAVAILABLE", "This service is unavailable. Try again later.", 503);
  }
  return data as T;
}

export async function ownTrustSettings(userId: string) {
  const db = await createClient();
  const [blocks, reports, requests, preferences] = await Promise.all([
    db.from("blocks").select("id,blocked_id,created_at").eq("blocker_id", userId).limit(100),
    db.from("reports").select("id,category,status,created_at").eq("reporter_id", userId).order("created_at", { ascending: false }).limit(100),
    db.from("privacy_requests").select("id,kind,status,last_error_code,created_at,completed_at").eq("subject_id", userId).order("created_at", { ascending: false }).limit(100),
    db.from("trust_settings").select("notifications_enabled,focus_mode").eq("user_id", userId).maybeSingle(),
  ]);
  if (blocks.error || reports.error || requests.error || preferences.error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Privacy settings are unavailable.", 503);
  return { blocks: blocks.data, reports: reports.data, requests: requests.data,
    preferences: preferences.data ?? { notifications_enabled: true, focus_mode: false } };
}

/** Explicit ownership and field projections; shared conversation data is excluded. */
export async function exportOwnData() {
  return trustRpc<{
    generatedAt: string; status: "complete" | "partial"; sections: Record<string, unknown>;
    unavailable: string[]; redactions: string;
  }>("trust_export_own_data");
}
