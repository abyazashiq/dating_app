import { allQuestionVersions, featureDefinitions, getQuestion } from "./content";
import { activeCorrections, activeResponses, deriveResponseEvidence } from "./engine";
import type { AssessmentSnapshot, Evidence, Response } from "./types";

const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Purge raw topic responses, including scenario IDs that differ from feature IDs. */
export function withdrawTopic(snapshot: AssessmentSnapshot, purpose: string) {
  const features = new Set(featureDefinitions.filter(item => item.consentPurpose === purpose).map(item => item.id));
  const questions = new Set(allQuestionVersions.filter(question =>
    question.prerequisites.some(rule => rule.type === "consent_active" && rule.purpose === purpose) ||
    question.featureIds.some(id => features.has(id)) ||
    question.options.some(option => option.effects.some(effect => features.has(effect.featureId)))
  ).map(question => question.id));
  return {
    snapshot: {
      ...snapshot, consentPurposes: snapshot.consentPurposes.filter(item => item !== purpose),
      responses: snapshot.responses.filter(item => !questions.has(item.questionId)),
      corrections: snapshot.corrections.filter(item => !features.has(item.featureId)),
    },
    // The existing SQL purge parameter covers both feature IDs and question IDs.
    withdrawn: [...new Set([...features, ...questions])],
  };
}

/**
 * Persisted evidence is required, not reconstructed from lossy aggregate states.
 * Graph activation is resolved for both sides so transitive branch changes and
 * correction-only nodes are detected even without a direct command for them.
 */
export function incrementalEvidence(
  before: AssessmentSnapshot, after: AssessmentSnapshot, previous: Evidence[],
  derive: (response: Response) => Evidence[] = deriveResponseEvidence,
) {
  const oldResponses = new Map(activeResponses(before).map(item => [item.questionId, item]));
  const responses = activeResponses(after);
  const newResponses = new Map(responses.map(item => [item.questionId, item]));
  const changedQuestions = new Set([...oldResponses.keys(), ...newResponses.keys()].filter(id =>
    !equal(oldResponses.get(id), newResponses.get(id))));
  const affected = new Set<string>();
  const markResponse = (response?: Response) => {
    if (!response || !response.active || response.status !== "answered") return;
    const question = getQuestion(response.questionId, response.questionVersion);
    if (response.answer && question?.featureIds[0]) affected.add(question.featureIds[0]);
    // All selected effects, not only the primary feature (multi-feature moments).
    for (const effect of question?.options.find(option => option.id === response.optionId)?.effects ?? []) affected.add(effect.featureId);
  };
  for (const id of changedQuestions) {
    markResponse(oldResponses.get(id)); markResponse(newResponses.get(id));
  }
  // Remove all evidence of changed responses, including now-inapplicable branches.
  const kept = previous.filter(item => {
    if (changedQuestions.has(item.questionId)) { affected.add(item.featureId); return false; }
    return true;
  });
  const added = responses.filter(item => changedQuestions.has(item.questionId) && item.active && item.status === "answered").flatMap(derive);
  for (const item of added) affected.add(item.featureId);
  const corrections = activeCorrections(after);
  const oldCorrections = activeCorrections(before);
  const correctionKeys = new Set([...oldCorrections, ...corrections].map(item => item.featureId));
  for (const id of correctionKeys) {
    if (!equal(oldCorrections.filter(item => item.featureId === id), corrections.filter(item => item.featureId === id))) affected.add(id);
  }
  // DB rows have no guaranteed order. Full derivation's response/effect order is
  // significant for equal-time evidence and must survive persisted reloads.
  const order = new Map(responses.map((item, index) => [item.questionId, index]));
  const evidence = [...kept, ...added].sort((a, b) =>
    (order.get(a.questionId) ?? -1) - (order.get(b.questionId) ?? -1) ||
    Number(a.id.slice(a.id.lastIndexOf(":") + 1)) - Number(b.id.slice(b.id.lastIndexOf(":") + 1)));
  return { snapshot: { ...after, responses }, evidence, corrections, affectedFeatureIds: affected, changedQuestionIds: changedQuestions };
}
