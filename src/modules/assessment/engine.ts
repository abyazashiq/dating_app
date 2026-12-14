import { allQuestionVersions, featureDefinitions, getQuestion, questionById, questions } from "./content";
import { answerValue, validateAnswer, validateFeatureValue } from "./values";
import { getFeatureDefinition } from "@/src/content/features";
import type { AssessmentSnapshot, Evidence, Question, Response } from "./types";

export const selectionVersion = "gap-conflict-topic-v2";
// Versioned content is immutable for the lifetime of a deployment. Cache these
// public lookups, never a member's answers or consent.
const selectionDimensions = new Map(featureDefinitions.map(feature => [feature.id, feature.dimension]));
const essentialSelectionFeatures = new Set(featureDefinitions.filter(feature => feature.essential).map(feature => feature.id));
export function activeResponses(snapshot: AssessmentSnapshot): Response[] {
  const current = new Map(snapshot.responses.map(response => [response.questionId, response]));
  const memo = new Map<string, boolean>();
  const eligible = (id: string, visited = new Set<string>()): boolean => {
    if (memo.has(id)) return memo.get(id)!;
    if (visited.has(id)) return false;
    const response = current.get(id);
    const question = response ? getQuestion(id, response.questionVersion) : questionById.get(id);
    if (!question) return false;
    const path = new Set([...visited, id]);
    const result = question.prerequisites.every(predicate => {
      if (predicate.type === "consent_active") return snapshot.consentPurposes.includes(predicate.purpose);
      const parent = current.get(predicate.questionId);
      return !!parent && parent.status === "answered" && predicate.optionIds.includes(parent.optionId ?? "") && eligible(predicate.questionId, path);
    });
    memo.set(id, result);
    return result;
  };
  return [...current.values()].map(response => ({ ...response, active: eligible(response.questionId) }));
}
export function isEligible(question: Question, snapshot: AssessmentSnapshot): boolean {
  const active = new Map(activeResponses(snapshot).filter(response => response.active).map(response => [response.questionId, response]));
  return eligibleFromActive(question, snapshot, active);
}
function eligibleFromActive(question: Question, snapshot: AssessmentSnapshot, active: Map<string, Response>): boolean {
  return question.prerequisites.every(predicate => predicate.type === "consent_active"
    ? snapshot.consentPurposes.includes(predicate.purpose)
    : predicate.optionIds.includes(active.get(predicate.questionId)?.optionId ?? ""));
}
export function deriveEvidence(snapshot: AssessmentSnapshot): Evidence[] {
  return activeResponses(snapshot).flatMap(deriveResponseEvidence);
}
/** A response must already have its authoritative graph activation resolved. */
export function deriveResponseEvidence(response: Response): Evidence[] {
  if (!response.active || response.status !== "answered") return [];
  const question = getQuestion(response.questionId, response.questionVersion);
  if (!question) return [];
  try { validateAnswer(question, response.optionId, response.answer); } catch { return []; }
  if (response.answer) {
    const feature = featureDefinitions.find(item => item.id === question.featureIds[0])!;
    const observation = answerValue(question, response);
    try { validateFeatureValue(feature, observation); } catch { return []; }
    return [{
      id: `${response.id}:0`, featureId: feature.id, attribute: "value" as const, observation,
      weight: 1, source: "direct" as const, context: question.format === "ranking" ? "ranked_leisure_context" : "self_declared_current",
      rationale: "Explicit typed response; acceptance, importance and flexibility remain independent.",
      questionId: question.id, questionVersion: question.version, optionId: "", createdAt: response.createdAt, active: true,
      definitionVersion: feature.version,
    }];
  }
  const option = question.options.find(item => item.id === response.optionId);
  return (option?.effects ?? []).map((effect, index) => ({
    ...effect, id: `${response.id}:${index}`, questionId: question.id, questionVersion: question.version,
    optionId: response.optionId!, createdAt: response.createdAt, active: true,
  }));
}
/** Eligibility of correction-only nodes also depends on parents and permissions. */
export function activeCorrections(snapshot: AssessmentSnapshot) {
  return snapshot.corrections.filter(item => {
    const question = questionById.get(item.featureId);
    return !!question && isEligible(question, snapshot);
  });
}
export const corePath = [
  "rel.intent.objective", "rel.structure.preferred_structure", "rel.children.child_intent",
  "rel.pace.meeting_pace", "rel.marriage.marriage_intent",
  "career.balance.protected_time", "geo.mobility.temporary_relocation", "geo.distance.distance_acceptance",
  "money.independence.sharing_method", "home.labour.chore_split", "interact.conflict.repair_timing",
  "interact.support.listening_vs_solutions", "interact.autonomy.shared_time_balance",
  "family.living.independent_home", "moment.friends-for-dinner", "moment.weekend-invitation",
  "practical.time.relationship_bandwidth", "moment.busy-day-contact",
];
export function nextQuestion(snapshot: AssessmentSnapshot, chapterId?: string, evidence = deriveEvidence(snapshot), allowedQuestionIds?: ReadonlySet<string>): Question | null {
  const resolved = activeResponses(snapshot);
  const active = new Map(resolved.filter(response => response.active).map(response => [response.questionId, response]));
  const answered = new Set(snapshot.responses.map(response => response.questionId));
  // Derive conflicts without importing inference (which consumes this public seam).
  const observations = new Map<string, Set<string>>();
  for (const item of evidence.filter(item => item.attribute === "value")) {
    const values = observations.get(item.featureId) ?? new Set<string>();
    values.add(JSON.stringify(item.observation)); observations.set(item.featureId, values);
  }
  const conflicts = new Set([...observations].filter(([id, values]) => values.size > 1 &&
    !snapshot.corrections.some(item => item.featureId === id && item.attribute === "value")).map(([id]) => id));
  const skipped = new Set(snapshot.responses.filter(response => response.status === "skipped").map(response => response.questionId));
  const eligible = questions.filter(question => (!allowedQuestionIds || allowedQuestionIds.has(question.id)) && (!chapterId || question.chapterId === chapterId) &&
    (!answered.has(question.id) || (conflicts.has(question.id) && !skipped.has(question.id))) && eligibleFromActive(question, snapshot, active));
  const history = resolved.filter(item => item.active && item.status === "answered");
  const recent = history.slice(-2).map(item => questionById.get(item.questionId));
  const dimensionOf = (question: Question) => selectionDimensions.get(question.featureIds[0])!;
  const exhaustedTopic = recent.length === 2 && recent.every(item => item && dimensionOf(item) === dimensionOf(recent[0]!))
    ? dimensionOf(recent[0]!) : null;
  const restrictedRun = recent.length === 2 && recent.every(question => question?.sensitivity === "restricted");
  const pool = eligible.filter(question => dimensionOf(question) !== exhaustedTopic && (!restrictedRun || question.sensitivity !== "restricted"));
  // Never strand the last remaining topic.
  const candidates = pool.length ? pool : eligible;
  const uncoveredEssential = eligible.filter(question => question.featureIds.some(id =>
    essentialSelectionFeatures.has(id) && !history.some(response => response.questionId === id)))
    .sort((a, b) => corePath.indexOf(a.id) - corePath.indexOf(b.id) || a.id.localeCompare(b.id))[0];
  if (uncoveredEssential) return uncoveredEssential;
  const clarifier = candidates.filter(question => question.featureIds.some(id => conflicts.has(id)) && question.format !== "scenario" && question.format !== "tradeoff")
    .sort((a, b) => a.id.localeCompare(b.id))[0];
  if (clarifier) return { ...clarifier, clarification: true };
  if (!chapterId) {
    const core = corePath.find(id => candidates.some(question => question.id === id));
    if (core) return questionById.get(core)!;
  }
  const counts = new Map<string, number>();
  for (const response of history) {
    const prior = questionById.get(response.questionId);
    const dimension = prior && dimensionOf(prior);
    if (dimension) counts.set(dimension, (counts.get(dimension) ?? 0) + 1);
  }
  const score = (question: Question) => {
    const dimension = dimensionOf(question);
    const gap = Math.max(0, Math.min(1, 1 - (counts.get(dimension) ?? 0) / 6));
    const essential = question.featureIds.some(id => essentialSelectionFeatures.has(id) && !history.some(item => item.questionId === id)) ? 100 : 0;
    const conflict = question.featureIds.some(id => conflicts.has(id)) ? 1 : 0;
    const sensitivityBudget = question.sensitivity === "restricted" ? 0.5 : 1;
    return essential + sensitivityBudget * (0.35 * gap + 0.25 * question.coveragePriority + 0.2 * conflict + 0.2 * gap) / Math.max(0.25, question.estimatedSeconds / 20);
  };
  return candidates.sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id))[0] ?? null;
}
export function validateContent(): string[] {
  const errors: string[] = [];
  if (featureDefinitions.length !== 240) errors.push("Registry must contain 240 features.");
  if (new Set(featureDefinitions.map(feature => feature.id)).size !== 240) errors.push("Duplicate feature IDs.");
  if (questions.length < 120 || new Set(questions.map(question => question.prompt)).size !== questions.length) errors.push("Insufficient distinct questions.");
  const walk = (id: string, path: string[]) => {
    if (path.includes(id)) { errors.push(`Cyclic prerequisite: ${id}`); return; }
    for (const predicate of questionById.get(id)?.prerequisites ?? []) {
      if (predicate.type === "answer_is") {
        const parent = questionById.get(predicate.questionId);
        if (!parent) errors.push(`Missing parent ${id}`);
        else if (predicate.optionIds.some(option => !parent.options.some(item => item.id === option))) errors.push(`Invalid branch option ${id}`);
        else walk(parent.id, [...path, id]);
      }
    }
  };
  const versions = allQuestionVersions.map(question => `${question.id}@${question.version}`);
  if (new Set(versions).size !== versions.length) errors.push("Duplicate question versions.");
  for (const question of allQuestionVersions) {
    walk(question.id, []);
    for (const permission of question.prerequisites) {
      if (permission.type === "consent_active" && (!question.featureIds.length ||
          question.featureIds.some(id => featureDefinitions.find(feature => feature.id === id)?.consentPurpose !== permission.purpose))) {
        errors.push(`Permission-scoped questions must map only to same-purpose features: ${question.id}`);
      }
    }
    // Rights-only withdrawal can safely isolate a pack only while dependent
    // questions share its permission. Fail release validation if that changes.
    for (const predicate of question.prerequisites) {
      if (predicate.type !== "answer_is") continue;
      const parent = questionById.get(predicate.questionId);
      const parentPurposes = parent?.featureIds.flatMap(id => {
        const purpose = featureDefinitions.find(feature => feature.id === id)?.consentPurpose;
        return purpose ? [purpose] : [];
      }) ?? [];
      if (parentPurposes.some(purpose => !question.prerequisites.some(rule => rule.type === "consent_active" && rule.purpose === purpose))) {
        errors.push(`Cross-purpose dependency requires explicit shared withdrawal scope: ${question.id}`);
      }
    }
    if (!question.options.length) errors.push(`Empty question ${question.id}`);
    for (const option of question.options) for (const effect of option.effects) {
      const feature = featureDefinitions.find(item => item.id === effect.featureId);
      if (!feature) errors.push(`Missing feature ${effect.featureId}`);
      else if (!getFeatureDefinition(feature.id, 2)?.options.includes(String(effect.observation))) errors.push(`Invalid observation ${question.id}`);
      else if (feature.elicitation === "direct_only" && effect.source !== "direct") errors.push(`Forbidden inference ${question.id}`);
    }
  }
  for (const feature of featureDefinitions) if (!questions.some(question => question.featureIds.includes(feature.id))) errors.push(`Uncovered ${feature.id}`);
  return errors;
}
