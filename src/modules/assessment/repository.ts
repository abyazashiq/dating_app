import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { AppError } from "@/src/core/errors";
import { allQuestionVersions } from "./content";
import { allFeatureVersions } from "@/src/content/features";
import type { AssessmentSnapshot, Correction, Evidence, FeatureState, Response } from "./types";
import type { Database } from "@/src/core/database.generated";
import { toJson } from "@/src/core/database-types";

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
    if (error.message.includes("REFINEMENT_REQUIRES_MEMBERSHIP")) throw new AppError("MEMBERSHIP_REQUIRED", "Further questions unlock after membership activation. Saved answers can still be reviewed.", 403);
    if (error.code === "40001") throw new AppError("STATE_CONFLICT", "Your story changed in another tab. Reload before editing again.", 409);
    if (error.code === "42501") throw new AppError("ACCOUNT_UNAVAILABLE", "This account cannot save changes.", 403);
    throw new AppError("DEPENDENCY_UNAVAILABLE", "The database could not save this change. Retry with the same request.", 503);
  }
  return Number(data);
}
