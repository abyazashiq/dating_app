import { questionById, questions } from "./content";
import { activeResponses, corePath } from "./engine";
import type { AssessmentSnapshot } from "./types";

/** Navigation progress, not readiness or confidence about a person. */
export function assessmentProgress(snapshot: AssessmentSnapshot, chapterId?: string) {
  const responses = activeResponses(snapshot);
  const answered = new Map(responses.filter(response => response.active && response.status === "answered").map(response => [response.questionId, response]));
  const ids = new Set(chapterId
    ? questions.filter(question => question.chapterId === chapterId && question.prerequisites.every(predicate =>
      predicate.type === "consent_active" ? snapshot.consentPurposes.includes(predicate.purpose) :
        predicate.optionIds.includes(answered.get(predicate.questionId)?.optionId ?? ""))).map(question => question.id)
    : corePath.filter(id => questionById.has(id)));
  const explored = new Set(responses
    .filter(response => response.active && ids.has(response.questionId) &&
      (response.status === "answered" || response.status === "skipped"))
    .map(response => response.questionId)).size;
  return { explored, total: ids.size, percent: ids.size ? Math.round(100 * explored / ids.size) : 0 };
}
