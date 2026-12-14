import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/src/core/database.generated";
import { AppError } from "@/src/core/errors";
import { loadAssessment } from "./repository";
import type { Evidence, FeatureState } from "./types";

/**
 * Internal owner-only evidence seam; never include evidence in the transport DTO.
 * Separate file avoids the concurrent generated-types edits to repository.ts.
 * Revision fences prevent mixing rows from separate committed replacements.
 */
export async function loadIncrementalAssessment(userId: string) {
  const before = await loadAssessment(userId, false);
  const db: SupabaseClient<Database> = await createClient();
  // Read both datasets inside the same before/after fence. Neither depends on
  // the other; serialising them added one remote round trip per load.
  const [evidence, states] = await Promise.all([
    (async () => {
      const evidence: Evidence[] = [];
      for (let offset = 0; ; offset += 500) {
        const page = await db.from("assessment_evidence").select("evidence").eq("user_id", userId)
          .order("id").range(offset, offset + 499);
        if (page.error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Your saved story evidence could not be loaded.", 503);
        evidence.push(...page.data.map(row => row.evidence as unknown as Evidence));
        if (page.data.length < 500) return evidence;
      }
    })(),
    db.from("feature_states").select("state").eq("user_id", userId),
  ]);
  if (states.error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Your saved story could not be loaded.", 503);
  const after = await loadAssessment(userId, false);
  if (before.snapshot.revision !== after.snapshot.revision || before.profileVersion !== after.profileVersion) {
    throw new AppError("STATE_CONFLICT", "Your story changed in another tab. Reload before editing again.", 409);
  }
  return { snapshot: after.snapshot, profileVersion: after.profileVersion,
    states: states.data.map(row => row.state as unknown as FeatureState), evidence };
}
