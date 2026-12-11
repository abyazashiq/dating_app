import { featureDefinitions, questionById, questions } from "./content";
import type { AssessmentSnapshot, Evidence, Question, Response } from "./types";

export const selectionVersion = "gap-v1";
export function activeResponses(snapshot: AssessmentSnapshot): Response[] {
  const current = new Map(snapshot.responses.map(response => [response.questionId, response]));
  const memo = new Map<string, boolean>();
  const eligible = (id: string, visited = new Set<string>()): boolean => {
    if (memo.has(id)) return memo.get(id)!;
    if (visited.has(id)) return false;
    const question = questionById.get(id);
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
  return question.prerequisites.every(predicate => predicate.type === "consent_active"
    ? snapshot.consentPurposes.includes(predicate.purpose)
    : predicate.optionIds.includes(active.get(predicate.questionId)?.optionId ?? ""));
}
export function deriveEvidence(snapshot: AssessmentSnapshot): Evidence[] {
  return activeResponses(snapshot).filter(response => response.active && response.status === "answered").flatMap(response => {
    const question = questionById.get(response.questionId);
    if (!question || question.version !== response.questionVersion) return [];
    const option = question.options.find(item => item.id === response.optionId);
    return (option?.effects ?? []).map((effect, index) => ({
      ...effect, id: `${response.id}:${index}`, questionId: question.id, questionVersion: question.version,
      optionId: response.optionId!, createdAt: response.createdAt, active: true,
    }));
  });
}
const corePath = [
  "rel.intent.objective", "rel.structure.preferred_structure", "rel.children.child_intent",
  "rel.pace.meeting_pace", "rel.marriage.marriage_intent",
  "career.balance.protected_time", "geo.mobility.temporary_relocation", "geo.distance.distance_acceptance",
  "money.independence.sharing_method", "home.labour.chore_split", "interact.conflict.repair_timing",
  "interact.support.listening_vs_solutions", "interact.autonomy.shared_time_balance",
  "family.living.independent_home", "moment.friends-for-dinner", "moment.weekend-invitation",
  "practical.time.relationship_bandwidth", "moment.busy-day-contact",
];
export function nextQuestion(snapshot: AssessmentSnapshot, chapterId?: string): Question | null {
  const answered = new Set(snapshot.responses.map(response => response.questionId));
  const eligible = questions.filter(question => (!chapterId || question.chapterId === chapterId) &&
    !answered.has(question.id) && isEligible(question, snapshot));
  if (!chapterId) {
    const core = corePath.find(id => eligible.some(question => question.id === id));
    if (core) return questionById.get(core)!;
  }
  const counts = new Map<string, number>();
  for (const response of activeResponses(snapshot).filter(item => item.active && item.status === "answered")) {
    const dimension = questionById.get(response.questionId)?.id.split(".").slice(0, 2).join(".");
    if (dimension) counts.set(dimension, (counts.get(dimension) ?? 0) + 1);
  }
  const score = (question: Question) => {
    const dimension = question.id.split(".").slice(0, 2).join(".");
    const gap = 1 - (counts.get(dimension) ?? 0) / 6;
    const essential = featureDefinitions.some(feature => question.featureIds.includes(feature.id) && feature.essential) ? 100 : 0;
    return essential + (0.35 * gap + 0.25 * question.coveragePriority + 0.2 * 0 + 0.2 * gap) / (question.estimatedSeconds / 20);
  };
  return eligible.sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id))[0] ?? null;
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
  for (const question of questions) {
    walk(question.id, []);
    if (!question.options.length) errors.push(`Empty question ${question.id}`);
    for (const option of question.options) for (const effect of option.effects) {
      const feature = featureDefinitions.find(item => item.id === effect.featureId);
      if (!feature) errors.push(`Missing feature ${effect.featureId}`);
      else if (!feature.options.includes(String(effect.observation))) errors.push(`Invalid observation ${question.id}`);
      else if (feature.elicitation === "direct_only" && effect.source !== "direct") errors.push(`Forbidden inference ${question.id}`);
    }
  }
  for (const feature of featureDefinitions) if (!questions.some(question => question.featureIds.includes(feature.id))) errors.push(`Uncovered ${feature.id}`);
  return errors;
}
