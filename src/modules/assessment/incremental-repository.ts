import "server-only";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";
import type { AssessmentSnapshot, Evidence, FeatureState } from "./types";

/**
 * A single SQL statement reads one consistent MVCC snapshot under owner RLS.
 * Evidence stays internal to the service, never in the public assessment DTO.
 * No shared cache, service-role bypass, client-supplied owner or paging cutoff.
 */
export async function loadIncrementalAssessment(userId: string) {
  const db = await createClient();
  const { data, error } = await db.rpc("read_own_assessment_snapshot");
  if (error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Your saved story could not be loaded. Please try again.", 503);
  if (!data) throw new AppError("ONBOARDING_REQUIRED", "Complete adult eligibility, consent and your essentials before starting private chapters.", 403);
  const result = data as unknown as {
    userId: string; snapshot: AssessmentSnapshot; profileVersion: number; refinementUnlocked: boolean;
    states: FeatureState[]; evidence: Evidence[];
  };
  if (result.userId !== userId) throw new AppError("ACCOUNT_UNAVAILABLE", "This account cannot load this story.", 403);
  return { snapshot: result.snapshot, profileVersion: result.profileVersion, states: result.states, evidence: result.evidence, refinementUnlocked: result.refinementUnlocked === true };
}
