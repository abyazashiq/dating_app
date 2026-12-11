import { authoredItems, chapters } from "@/src/content/questions";
import { featureById, featureDefinitions } from "@/src/content/features";
import type { Predicate, Question } from "./types";
import { scenarioQuestions } from "@/src/content/questions/scenarios";
import { typedQuestions } from "@/src/content/questions/typed";

// Conditional nodes are not asked unless the direct parent makes them applicable.
const branches: Record<string, { parent: string; options: string[] }> = {
  "rel.marriage.timeline": { parent: "rel.marriage.marriage_intent", options: ["o1", "o2"] },
  "rel.marriage.ceremony_scale": { parent: "rel.marriage.marriage_intent", options: ["o1", "o2"] },
  "rel.marriage.ceremony_meaning": { parent: "rel.marriage.marriage_intent", options: ["o1", "o2"] },
  "rel.children.child_timing": { parent: "rel.children.child_intent", options: ["o1", "o2"] },
  "rel.children.parenting_approach": { parent: "rel.children.child_intent", options: ["o1", "o2"] },
  "geo.distance.max_duration": { parent: "geo.distance.distance_acceptance", options: ["o1", "o2", "o3"] },
  "geo.distance.visit_frequency": { parent: "geo.distance.distance_acceptance", options: ["o1", "o2", "o3"] },
  "geo.distance.reunion_plan": { parent: "geo.distance.distance_acceptance", options: ["o1", "o2", "o3"] },
  "career.education.study_timeline": { parent: "career.education.further_study_intent", options: ["o1", "o2", "o4"] },
};
export const legacyQuestions: Question[] = [...authoredItems.map((item): Question => {
  const feature = featureById.get(item.id)!;
  const branch = branches[item.id];
  const prerequisites: Predicate[] = [];
  if (feature.consentPurpose) prerequisites.push({ type: "consent_active", purpose: feature.consentPurpose });
  if (branch) prerequisites.push({ type: "answer_is", questionId: branch.parent, optionIds: branch.options });
  return {
    id: item.id, version: 1, chapterId: item.chapterId, format: "choice", prompt: item.prompt,
    context: "Your stated answer is private. It is not a personality label. You can change it later.",
    options: item.choices.map((label, index) => ({
      id: `o${index + 1}`, label,
      effects: [{
        featureId: item.id, attribute: "value", observation: label, weight: 1, source: "direct",
        context: "self_declared_current", rationale: "An explicit answer about this topic; no other traits are inferred.",
      }], branchHints: Object.entries(branches).filter(([, value]) => value.parent === item.id && value.options.includes(`o${index + 1}`)).map(([id]) => id),
    })),
    // Preserve immutable v1 question metadata; ordinary feature values remain private answers.
    prerequisites, featureIds: [item.id], sensitivity: feature.sensitivity === "restricted" ? "restricted" : "personal", estimatedSeconds: 20,
    coveragePriority: feature.essential ? 1 : 0.6,
    followups: Object.entries(branches).filter(([, value]) => value.parent === item.id).map(([id]) => id),
    skipAllowed: !feature.essential, revealPolicy: "owner_only", locale: "en",
  };
}), ...scenarioQuestions];
export const legacyQuestionById = new Map(legacyQuestions.map(question => [question.id, question]));
const upgrades = typedQuestions(legacyQuestions);
export const questions: Question[] = [...legacyQuestions.filter(question => !upgrades.some(item => item.id === question.id)), ...upgrades];
export const allQuestionVersions = [...legacyQuestions, ...upgrades];
export function getQuestion(id: string, version: number): Question | undefined {
  return allQuestionVersions.find(question => question.id === id && question.version === version);
}
export { chapters, featureDefinitions, featureById };
export const questionById = new Map(questions.map(question => [question.id, question]));
