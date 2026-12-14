import "server-only";
import { createAdminClient } from "@/src/core/admin-db";
import { AppError } from "@/src/core/errors";
import type { Actor } from "@/src/contracts";
import { featureDefinitions, type AssessmentSnapshot, type FeatureState } from "@/src/modules/assessment";
import { assessmentReadiness } from "@/src/modules/inference";
import { scoreProfiles, toMatchingFeatures, scoringModel } from "./scoring";
import { practicalFeasibility } from "./feasibility";
import { loadArrangementDeclarations } from "./arrangement-loader";
const publicDomainNames: Record<string, string> = {
  A: "Relationship plans", B: "Values in everyday life", C: "Work and location",
  D: "Money and home", E: "Communication", F: "Home and belonging",
  G: "Everyday rhythms", H: "Practical plans",
};

/**
 * Privileged bounded computation, only after cookie authorization. No candidate
 * IDs, raw features, counts or private reasons are returned to the HTTP client.
 * SQL rechecks all profile versions and hard eligibility at every use.
 */
export async function recomputeMatches(actor: Actor): Promise<void> {
  const db = createAdminClient();
  const { data: owner, error: ownerError } = await db.from("accounts")
    .select("id,mode,cohort,status,onboarding_complete,profile_version").eq("id", actor.id).single();
  if (ownerError || !owner || owner.status !== "active" || owner.mode !== "evaluation" || owner.cohort !== actor.cohort) {
    throw new AppError("ACCOUNT_UNAVAILABLE", "This evaluation account is unavailable.", 403);
  }
  const { data: shortlist, error: shortlistError } = await db.rpc("matching_shortlist", { p_user_id: actor.id });
  if (shortlistError) throw new AppError("DEPENDENCY_UNAVAILABLE", "Availability could not be checked. Nothing was charged.", 503);
  const candidateIds = (shortlist as Array<{ candidate_id: string }> ?? []).map(r => r.candidate_id);
  const ids = [actor.id, ...candidateIds];
  const { data: accounts, error: accountError } = await db.from("accounts").select("id,profile_version,onboarding_complete").in("id", ids).limit(101);
  if (accountError || !accounts) throw new AppError("DEPENDENCY_UNAVAILABLE", "Profiles could not be checked.", 503);
  // Version snapshots precede declarations/evidence. Concurrent own saves advance
  // profile_version, so SQL cannot authorize a decision using old declarations.
  const declarations = await loadArrangementDeclarations(ids);
  const states = new Map<string, FeatureState[]>(ids.map(id => [id, []]));
  const purposes = new Map<string, string[]>(ids.map(id => [id, []]));
  const snapshots = new Map<string, AssessmentSnapshot>();
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += 3) chunks.push(ids.slice(i, i + 3));
  // Each query <= 3×240 states, below standard PostgREST 1,000-row cap.
  for (let i = 0; i < chunks.length; i += 4) {
    await Promise.all(chunks.slice(i, i + 4).map(async chunk => {
      const [features, consents, sessions] = await Promise.all([
        db.from("feature_states").select("user_id,state").in("user_id", chunk).limit(750),
        db.from("assessment_topic_consents").select("user_id,purpose").in("user_id", chunk).is("withdrawn_at", null).limit(100),
        db.from("assessment_sessions").select("user_id,snapshot").in("user_id", chunk).limit(3),
      ]);
      if (features.error || consents.error || sessions.error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Your current story could not be checked.", 503);
      for (const row of features.data ?? []) states.get(row.user_id)?.push(row.state as unknown as FeatureState);
      for (const row of consents.data ?? []) purposes.get(row.user_id)?.push(row.purpose);
      for (const row of sessions.data ?? []) snapshots.set(row.user_id, row.snapshot as unknown as AssessmentSnapshot);
    }));
  }
  const ownStates = states.get(actor.id) ?? [];
  const ready = owner.onboarding_complete && assessmentReadiness(ownStates, purposes.get(actor.id) ?? [], snapshots.get(actor.id)).ready;
  const saved = await db.from("matching_readiness").upsert({
    user_id: actor.id, profile_version: owner.profile_version, ready, updated_at: new Date().toISOString(),
  });
  if (saved.error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Your readiness could not be saved.", 503);
  if (!ready || !candidateIds.length) return;
  const accountById = new Map(accounts.map(a => [a.id, a]));
  const profileRows = await db.from("member_profiles").select("user_id,city_id").in("user_id", ids).limit(101);
  if (profileRows.error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Practical preferences could not be checked.", 503);
  const cityById = new Map((profileRows.data ?? []).map(row => [row.user_id, row.city_id]));
  const ownFeatures = toMatchingFeatures(ownStates, featureDefinitions);
  const computedAt = Date.now();
  const evaluationDate = new Date(computedAt).toISOString().slice(0, 10);
  const expiresAt = new Date(Math.min(computedAt + 120000, Date.parse(`${evaluationDate}T00:00:00Z`) + 86400000)).toISOString();
  const scores = candidateIds.flatMap(candidateId => {
    const candidate = accountById.get(candidateId);
    if (!candidate) return [];
    const theirs = states.get(candidateId) ?? [];
    const candidateReady = candidate.onboarding_complete && assessmentReadiness(theirs, purposes.get(candidateId) ?? [], snapshots.get(candidateId)).ready;
    const theirFeatures = toMatchingFeatures(theirs, featureDefinitions);
    const practical = practicalFeasibility(
      ownFeatures, theirFeatures, cityById.get(actor.id) ?? "", cityById.get(candidateId) ?? "",
      declarations.get(actor.id), declarations.get(candidateId), evaluationDate,
    );
    const result = scoreProfiles(ownFeatures, theirFeatures, practical.score);
    const explanation = result.reasons.map(domain => publicDomainNames[domain]).filter(Boolean)
      .map(name => `${name}: both of you explicitly allowed these starting points to be shared.`);
    if (!explanation.length) explanation.push("Your declared eligibility preferences are reciprocal. Private answers are not shared here.");
    return [{
      user_id: actor.id, candidate_id: candidateId, profile_version: owner.profile_version,
      candidate_version: candidate.profile_version, directional_a: result.directionalA,
      directional_b: result.directionalB, mutual: result.mutual, coverage: result.coverage,
      feasibility: result.feasibility, rank_score: result.rank, eligible: result.eligible && candidateReady && practical.eligible,
      model_version: scoringModel.version,
      explanation, expires_at: expiresAt,
    }];
  });
  if (scores.length) {
    const savedScores = await db.from("matching_scores").upsert(scores, { onConflict: "user_id,candidate_id" });
    if (savedScores.error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Compatibility could not be refreshed.", 503);
  }
}
