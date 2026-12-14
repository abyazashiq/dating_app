import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { AppError } from "@/src/core/errors";
import { allQuestionVersions } from "./content";
import { allFeatureVersions } from "@/src/content/features";
import type { AssessmentSnapshot, Correction, Evidence, FeatureState, Response } from "./types";
import type { Database } from "@/src/core/database.generated";
import { toJson } from "@/src/core/database-types";

export async function loadAssessment(userId: string, includeStates = true): Promise<{ snapshot: AssessmentSnapshot; states: FeatureState[]; profileVersion: number }> {
  const db = await createClient();
  const [session, states, account] = await Promise.all([
    db.from("assessment_sessions").select("snapshot").eq("user_id", userId).maybeSingle(),
    includeStates ? db.from("feature_states").select("state").eq("user_id", userId) : Promise.resolve({ data: [], error: null }),
    db.from("accounts").select("profile_version,onboarding_complete,dob").eq("id", userId).single(),
  ]);
  if (session.error || states.error || account.error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Your saved story could not be loaded. The database may be unavailable or awaiting migrations.", 503);
  const today = new Date();
  // Lexical ISO-date cutoff avoids rolling leap-day cutoffs forward into March.
  const adultBefore = `${today.getUTCFullYear() - 18}${today.toISOString().slice(4, 10)}`;
  if (!account.data.onboarding_complete || !account.data.dob || account.data.dob > adultBefore) {
    throw new AppError("ONBOARDING_REQUIRED", "Complete adult eligibility, consent and your essentials before starting private chapters.", 403);
  }
  return {
    snapshot: (session.data?.snapshot ?? { revision: 0, responses: [], corrections: [], consentPurposes: [] }) as unknown as AssessmentSnapshot,
    states: (states.data ?? []).map(row => row.state as unknown as FeatureState), profileVersion: account.data.profile_version,
  };
}
export async function commitAssessment(input: {
  userId: string; expectedRevision: number; key: string; commandHash: string; snapshot: AssessmentSnapshot;
  response: Response | null; correction: Correction | null; evidence: Evidence[]; states: FeatureState[]; withdrawn: string[];
}): Promise<number> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret?.startsWith("sb_secret_")) throw new AppError("DEPENDENCY_UNAVAILABLE", "Saving requires the configured evaluation database and private server key. Nothing was saved.", 503);
  const db = createSupabaseClient<Database>(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.rpc("commit_assessment", {
    p_user_id: input.userId, p_expected_revision: input.expectedRevision, p_key: input.key,
    p_command: { sha256: input.commandHash }, p_snapshot: toJson(input.snapshot), p_response: toJson(input.response),
    p_correction: toJson(input.correction), p_evidence: toJson(input.evidence), p_states: toJson(input.states),
    p_features: toJson(allFeatureVersions), p_questions: toJson(allQuestionVersions), p_withdraw_features: input.withdrawn,
  });
  if (error) {
    if (error.code === "40001") throw new AppError("STATE_CONFLICT", "Your story changed in another tab. Reload before editing again.", 409);
    if (error.code === "42501") throw new AppError("ACCOUNT_UNAVAILABLE", "This account cannot save changes.", 403);
    throw new AppError("DEPENDENCY_UNAVAILABLE", "The database could not save this change. Retry with the same request.", 503);
  }
  return Number(data);
}
