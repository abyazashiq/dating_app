import "server-only";
import { createClient } from "@supabase/supabase-js";
import { assertEvaluationConfig } from "./config";
import { AppError } from "./errors";
import type { Database } from "./database.generated";

/** Only call after requireActor/resource authorization. Never export to a client. */
export function createAdminClient() {
  assertEvaluationConfig();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key?.startsWith("sb_secret_")) throw new AppError("DEPENDENCY_UNAVAILABLE", "Secure evaluation services have not been configured.", 503);
  return createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
