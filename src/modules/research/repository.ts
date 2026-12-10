import "server-only";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";

export async function researchRpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const db = await createClient();
  const { data, error } = await db.rpc(name, args);
  if (error) throw new AppError(error.code === "42501" ? "FORBIDDEN" : "DEPENDENCY_UNAVAILABLE",
    error.code === "42501" ? "Moderator access is required." : "Research data is unavailable.", error.code === "42501" ? 403 : 503);
  return data as T;
}
export async function ownConsent(userId: string) {
  const db = await createClient();
  const [current, history] = await Promise.all([
    db.from("research_consent").select("active,version,updated_at").eq("user_id", userId).maybeSingle(),
    db.from("research_consent_history").select("active,version,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
  ]);
  if (current.error || history.error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Research consent is unavailable.", 503);
  return { current: current.data ?? { active: false, version: "2026-12-11", updated_at: null }, history: history.data };
}
