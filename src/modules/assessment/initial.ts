import { featureById, getQuestion, questions } from "./content";
import { macroDomains } from "@/src/content/features";
import { activeResponses, nextQuestion } from "./engine";
import type { AssessmentSnapshot, Question } from "./types";

export const initialAnswersPerArea = 5;
export const initialAssessmentVersion = "eight-areas-five-answers-v1";
export function initialQuestionArea(question: Question) {
  return featureById.get(question.featureIds[0])?.domain;
}
export function isInitialQuestion(question: Question) {
  return !question.prerequisites.some(predicate => predicate.type === "consent_active") &&
    question.sensitivity !== "restricted" && !!initialQuestionArea(question);
}
export function initialAssessment(snapshot: AssessmentSnapshot) {
  const counts = new Map<string, Set<string>>(macroDomains.map(area => [area.id, new Set()]));
  for (const response of activeResponses(snapshot)) {
    if (!response.active || response.status !== "answered") continue;
    const question = getQuestion(response.questionId, response.questionVersion);
    if (question && isInitialQuestion(question)) counts.get(initialQuestionArea(question)!)?.add(question.id);
  }
  const areas = macroDomains.map(area => ({ ...area, answered: counts.get(area.id)!.size,
    completed: Math.min(initialAnswersPerArea, counts.get(area.id)!.size), required: initialAnswersPerArea }));
  const answered = areas.reduce((sum, area) => sum + area.completed, 0);
  return { areas, answered, total: initialAnswersPerArea * areas.length,
    remaining: initialAnswersPerArea * areas.length - answered,
    complete: areas.every(area => area.answered >= initialAnswersPerArea),
    percent: Math.round(100 * answered / (initialAnswersPerArea * areas.length)) };
}
export function nextInitialQuestion(snapshot: AssessmentSnapshot, chapterId?: string) {
  const progress = initialAssessment(snapshot);
  const unanswered = questions.filter(question => isInitialQuestion(question) &&
    !snapshot.responses.some(response => response.questionId === question.id && response.active && response.status === "answered") &&
    (!chapterId || question.chapterId === chapterId));
  // Finish one broad area at a time. Skipped questions remain reopenable.
  for (const area of progress.areas.filter(item => item.answered < item.required)) {
    const ids = new Set(unanswered.filter(question => initialQuestionArea(question) === area.id).map(question => question.id));
    const next = nextQuestion(snapshot, chapterId, undefined, ids);
    if (next) return next;
  }
  return null;
}
export function canAnswerWithoutRefinement(snapshot: AssessmentSnapshot, question: Question) {
  if (activeResponses(snapshot).some(response => response.questionId === question.id && response.active && response.status === "answered")) return true;
  return isInitialQuestion(question) && (initialAssessment(snapshot).areas.find(area => area.id === initialQuestionArea(question))?.answered ?? 5) < 5;
}
