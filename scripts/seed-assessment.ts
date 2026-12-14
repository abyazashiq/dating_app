import { createHash } from "node:crypto";
import {
  activeResponses, deriveEvidence, legacyFeatureById as featureById,
  legacyFeatureDefinitions as featureDefinitions, isEligible,
  nextQuestion, legacyQuestionById as questionById, legacyQuestions as questions, validateContent,
  allFeatureVersions, allQuestionVersions,
} from "../src/modules/assessment";
import type { AssessmentSnapshot, Correction, Response } from "../src/modules/assessment";
import { aggregateProfile, assessmentReadiness } from "../src/modules/inference";
import type { SeedContext, SeedIntegration, SeedProfile } from "./seed";

export type FixtureCommand =
  | { type: "answer"; questionId: string; optionId: string }
  | { type: "correction"; correction: Omit<Correction, "createdAt"> };

export function fixtureUuid(namespace: string): string {
  const h = createHash("sha256").update(namespace).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
const empty = (): AssessmentSnapshot => ({ revision: 0, responses: [], corrections: [], consentPurposes: [] });
const digest = (value: unknown): string => createHash("sha256").update(JSON.stringify(value)).digest("hex");
// Postgres JSONB object key order is not JS insertion order.
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value !== null && typeof value === "object") {
    return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

/**
 * Authored fictional choices, not a score fixture. Every non-sensitive applicable
 * question is answered through the real graph. A/B share a story variant; other
 * fixtures vary ordinary positions and explicitly accept a broader range.
 * A/B explicitly accept their stated positions, so their real fit—not a forced
 * recommendation or fake score—makes the evaluator pair stand out.
 * Optional restricted topics stay unconsented/unanswered.
 */
export function buildFixtureCommands(profile: SeedProfile): FixtureCommand[] {
  if (profile.scenario !== "paid" && profile.scenario !== "no-supply") return [];
  const errors = validateContent();
  if (errors.length) throw new Error("Assessment content validation failed");
  const variant = ["member-a", "member-b"].includes(profile.key) ? "pair" : profile.key;
  const supplyIndex = /^supply-[1-6]$/.test(profile.key) ? Number(profile.key.slice(-1)) - 1 : -1;
  const answerVariant = supplyIndex >= 0 ? "pair" : variant;
  const supplyDifference = [
    "life.leisure.entertainment_preference", "life.leisure.creative_interest",
    "social.energy.hosting_preference", "interact.communication.communication_medium",
    "life.routine.weekend_pattern", "life.exploration.new_experience_frequency",
  ][supplyIndex];
  const commands: FixtureCommand[] = [];
  let snapshot = empty();
  for (let count = 0; count <= questions.length; count++) {
    const answered = new Set(snapshot.responses.map(response => response.questionId));
    // Start with the real adaptive core, then cover the remaining authored bank
    // in stable order using the same branch/consent predicate evaluator. Avoid
    // repeatedly ranking the entire bank for a deliberately comprehensive seed.
    const next = count < 18 ? nextQuestion(snapshot) : null;
    const question = count < 18 ? (next ? questionById.get(next.id) : null) :
      questions.find(item => !answered.has(item.id) && isEligible(item, snapshot));
    if (!question) break;
    const essential = question.featureIds.some(id => featureById.get(id)?.essential);
    let index = essential ? 0 :
      Number.parseInt(digest(`${answerVariant}:${question.id}`).slice(0, 8), 16) % Math.min(3, question.options.length);
    if (!essential && question.id === supplyDifference) index = (index + 1) % Math.min(3, question.options.length);
    const command: FixtureCommand = { type: "answer", questionId: question.id, optionId: question.options[index].id };
    commands.push(command);
    snapshot = applyFixtureCommand(snapshot, command, `plan:${profile.key}:${count}`, "2026-12-11T00:00:00.000Z").snapshot;
  }
  // These are explicit fixture declarations of partner acceptance, not inferred
  // tolerance, invented question effects or hidden scoring overrides.
  for (const definition of featureDefinitions) {
    const response = snapshot.responses.find(item => item.questionId === definition.id);
    if (!response) continue;
    if (!["scored", "gating"].includes(definition.role)) continue;
    const selected = questionById.get(response.questionId)!.options.find(option => option.id === response.optionId)!;
    commands.push({
      type: "correction", correction: {
        featureId: definition.id, attribute: "acceptablePartner", action: "correct",
        value: { type: "set", values: definition.essential || variant === "pair" ? [selected.label] : [...definition.options] },
        visibility: "private", nonNegotiable: false,
        note: "Authored fictional fixture: explicitly acceptable partner positions, not inferred from my own answer.",
      },
    });
    if (definition.essential) commands.push({
      type: "correction", correction: {
        featureId: definition.id, attribute: "value", action: "confirm", value: selected.label,
        visibility: "private", nonNegotiable: true,
        note: "Authored fictional fixture: this settled goal and its explicit acceptance are a requirement.",
      },
    });
  }
  return commands;
}

export function applyFixtureCommand(
  previous: AssessmentSnapshot, command: FixtureCommand, key: string, createdAt: string,
): { snapshot: AssessmentSnapshot; response: Response | null; correction: Correction | null } {
  // All edits below replace arrays/objects; never deep-copy the growing history
  // on every fixture step, and never mutate previous response/correction values.
  const snapshot: AssessmentSnapshot = { ...previous };
  let response: Response | null = null;
  let correction: Correction | null = null;
  if (command.type === "answer") {
    const question = questionById.get(command.questionId);
    if (!question || !isEligible(question, snapshot) || !question.options.some(option => option.id === command.optionId)) {
      throw new Error("Fixture response violates actual question graph");
    }
    response = {
      id: fixtureUuid(`${key}:response`), questionId: question.id, questionVersion: question.version,
      optionId: command.optionId, status: "answered", active: true, createdAt,
      presentedOrder: question.options.map(option => option.id),
    };
    snapshot.responses = [...snapshot.responses.filter(item => item.questionId !== question.id), response];
  } else {
    const definition = featureById.get(command.correction.featureId);
    if (!definition || !isEligible(questionById.get(definition.id)!, snapshot)) throw new Error("Inapplicable fixture correction");
    if (definition.consentPurpose && !snapshot.consentPurposes.includes(definition.consentPurpose)) throw new Error("Missing topic permission");
    if (command.correction.attribute === "acceptablePartner") {
      const value = command.correction.value as { type: string; values: string[] };
      if (value.type !== "set" || !value.values.length || value.values.some(item => !definition.options.includes(item))) {
        throw new Error("Fixture acceptance must reference actual declared options");
      }
    } else if (command.correction.attribute === "value" &&
      !definition.options.includes(String(command.correction.value))) throw new Error("Invalid fixture position");
    correction = { ...command.correction, createdAt };
    snapshot.corrections = [...snapshot.corrections.filter(item =>
      !(item.featureId === correction!.featureId && item.attribute === correction!.attribute)), correction];
  }
  snapshot.responses = activeResponses(snapshot);
  return { snapshot, response, correction };
}

/** RPC-only per-user writes with deterministic keys and exact-prefix recovery. */
export const seedAssessmentFixtures: SeedIntegration = async (context: SeedContext) => {
  let completed = 0;
  let preserved = 0;
  for (const profile of context.profiles) {
    if (profile.scenario !== "paid" && profile.scenario !== "no-supply") continue;
    const { data: account, error: accountError } = await context.client.from("accounts")
      .select("mode,cohort,status,role,onboarding_complete,profile_version,created_at").eq("id", profile.userId).single();
    if (accountError || !account) throw new Error("Assessment seed account lookup failed");
    if (account.mode !== "evaluation" || account.cohort !== "evaluation") throw new Error("Refusing non-evaluation assessment");
    const { data: session, error: sessionError } = await context.client.from("assessment_sessions")
      .select("revision,snapshot").eq("user_id", profile.userId).maybeSingle();
    if (sessionError) throw new Error("Assessment seed session lookup failed");
    const commands = buildFixtureCommands(profile);
    const revision = session?.revision ?? 0;
    if (account.status !== "active" || account.role !== "member" || !account.onboarding_complete ||
      account.profile_version !== 1 + revision || revision > commands.length) { preserved++; continue; }
    const createdAt = new Date(account.created_at).toISOString();
    const operationKey = (index: number) => fixtureUuid(`${context.namespace}:${profile.userId}:assessment-v1:${index}`);
    let snapshot = empty();
    for (let index = 0; index < revision; index++) {
      snapshot = applyFixtureCommand(snapshot, commands[index], operationKey(index), createdAt).snapshot;
      snapshot.revision++;
    }
    if (canonical(session?.snapshot ?? empty()) !== canonical(snapshot)) { preserved++; continue; }
    // A user operation with otherwise coincidentally equal values still isn't ours.
    if (revision) {
      const { data: last, error } = await context.client.from("assessment_operations")
        .select("command,revision").eq("user_id", profile.userId).eq("idempotency_key", operationKey(revision - 1)).maybeSingle();
      if (error) throw new Error("Assessment seed provenance lookup failed");
      if (!last || last.revision !== revision ||
        canonical(last.command) !== canonical({ sha256: digest(commands[revision - 1]) })) { preserved++; continue; }
    }
    for (let index = revision; index < commands.length; index++) {
      const step = applyFixtureCommand(snapshot, commands[index], operationKey(index), createdAt);
      const evidence = deriveEvidence(step.snapshot);
      const activeCorrections = step.snapshot.corrections.filter(item => isEligible(questionById.get(item.featureId)!, step.snapshot));
      const states = aggregateProfile(evidence, activeCorrections, 2 + index, createdAt);
      const { data: result, error } = await context.client.rpc("commit_assessment", {
        p_user_id: profile.userId, p_expected_revision: index, p_key: operationKey(index),
        p_command: { sha256: digest(commands[index]) }, p_snapshot: step.snapshot,
        p_response: step.response, p_correction: step.correction, p_evidence: evidence, p_states: states,
        // Register/check immutable definitions on each user's first *new* step.
        p_features: index === revision ? allFeatureVersions : [],
        p_questions: index === revision ? allQuestionVersions : [], p_withdraw_features: [],
      });
      if (error || result !== index + 1) throw new Error("Assessment seed commit refused; preserve state and inspect securely");
      snapshot = { ...step.snapshot, revision: index + 1 };
    }
    const { data: saved, error } = await context.client.from("feature_states").select("state").eq("user_id", profile.userId);
    if (error || !saved) throw new Error("Assessment seed state verification failed");
    const states = aggregateProfile(deriveEvidence(snapshot), snapshot.corrections, 1 + snapshot.revision, createdAt);
    if (canonical(saved.map(row => row.state).sort((a, b) => a.featureId.localeCompare(b.featureId))) !==
      canonical(states.sort((a, b) => a.featureId.localeCompare(b.featureId)))) throw new Error("Persisted assessment differs from pure derivation");
    if (!assessmentReadiness(states, snapshot.consentPurposes, snapshot).ready) throw new Error("Actual assessment coverage is insufficient");
    completed++;
  }
  return {
    complete: completed === context.profiles.filter(profile => profile.scenario === "paid" || profile.scenario === "no-supply").length && preserved === 0,
    detail: `${completed} paid/no-supply assessments verified against actual graph/evidence/readiness; ${preserved} edited or unavailable fixtures preserved. No matching projections written.`,
  };
};
