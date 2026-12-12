import "server-only";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";
import type { FunctionCall } from "@/src/core/database-types";

export async function researchRpc<T = unknown>(...[name, args]: FunctionCall): Promise<T> {
  const db = await createClient();
  const { data, error } = await db.rpc(name, args);
  if (error) throw new AppError(error.code === "42501" ? "FORBIDDEN" : "DEPENDENCY_UNAVAILABLE",
    error.code === "42501" ? "Moderator access is required." : "Research data is unavailable.", error.code === "42501" ? 403 : 503);
  return data as T;
}
export async function ownConsent(userId: string) {
  void userId; // SQL derives ownership from auth.uid(), never a caller-supplied ID.
  return researchRpc<{ current: { active: boolean; version: string; updated_at: string | null };
    history: Array<{ active: boolean; version: string; created_at: string }> }>("privacy_research_consent");
}
