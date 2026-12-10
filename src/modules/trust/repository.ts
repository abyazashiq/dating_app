import "server-only";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";

export async function trustRpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const db = await createClient();
  const { data, error } = await db.rpc(name, args);
  if (error) {
    if (error.code === "42501") throw new AppError("FORBIDDEN", "You do not have permission for this action.", 403);
    if (error.code === "40001") throw new AppError("VERSION_CONFLICT", "This case changed. Reload before acting.", 409);
    if (error.code === "22023" || error.code === "23514") throw new AppError("INVALID_INPUT", "Check the target and supplied fields.", 400);
    if (error.code === "54000") throw new AppError("RATE_LIMITED", "Please wait before sending another report.", 429);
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
export async function exportOwnData(userId: string) {
  const db = await createClient();
  const sources = [
    { table: "accounts", owner: "id", fields: "id,role,mode,cohort,status,dob,onboarding_complete,discovery_state,last_active,profile_version" },
    { table: "member_profiles", owner: "user_id", fields: "display_name,city_id,bio,gender,intention,avatar_seed" },
    { table: "partner_preferences", owner: "user_id", fields: "min_age,max_age,genders,city_ids,intentions" },
    { table: "consents", owner: "user_id", fields: "purpose,version" },
    { table: "reports", owner: "reporter_id", fields: "id,category,status,created_at" },
    { table: "privacy_requests", owner: "subject_id", fields: "id,kind,status,created_at,completed_at" },
    { table: "research_consent", owner: "user_id", fields: "scope,version,active,updated_at" },
    { table: "research_consent_history", owner: "user_id", fields: "version,active,created_at" },
    { table: "trust_settings", owner: "user_id", fields: "notifications_enabled,focus_mode,updated_at" },
    { table: "metric_events", owner: "user_id", fields: "outcome,updated_at" },
  ] as const;
  const sections: Record<string, unknown> = {};
  const unavailable: string[] = [];
  await Promise.all(sources.map(async ({ table, owner, fields }) => {
    const { data, error } = await db.from(table).select(fields).eq(owner, userId).limit(1000);
    if (error) unavailable.push(table);
    else sections[table] = data;
  }));
  return {
    generatedAt: new Date().toISOString(),
    status: "partial" as const,
    sections,
    unavailable: unavailable.sort(),
    omitted: ["partner identifiers and private data", "shared messages and submitted evidence", "assessment, inference, matching, membership, connections, games, chat and media exports await domain adapters"],
    limit: "At most 1,000 records per section. This is not yet a complete portability export.",
  };
}
