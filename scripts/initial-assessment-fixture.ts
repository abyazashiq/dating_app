/** Authored, non-provider fixture answers for local policy/flow tests only. */
import { answerValue, featureById, initialAssessment, nextInitialQuestion, validateAnswer, validateFeatureValue,
  type AssessmentSnapshot, type Question, type Response, type TypedAnswer } from "../src/modules/assessment";

export function fixtureAnswer(question: Question): Pick<Response, "optionId" | "answer"> {
  let answer: TypedAnswer | undefined;
  if (question.format === "set") answer = { type: "set", optionIds: question.options.slice(0, question.input.minItems ?? 1).map(option => option.id) };
  if (question.format === "ranking") answer = { type: "ranking", optionIds: question.options.map(option => option.id) };
  if (question.format === "spectrum") answer = { type: "spectrum", value: question.input.min ?? 0 };
  if (question.format === "range") answer = { type: "range", value: { min: question.input.min ?? 0, max: question.input.min ?? 0 } };
  if (question.format === "timeline") answer = { type: "timeline", value: question.input.unit === "months" ? { durationMonths: 12 } : { earliest: "2028-01-01", latest: "2030-01-01" } };
  if (question.format === "conditional") {
    const ruleId = question.input.ruleIds?.[0] ?? "firm_reunion_date";
    answer = { type: "conditional", value: { ruleId, args: ruleId === "firm_reunion_date" ? { date: "2028-01-01" } :
      ruleId === "regular_review" ? { everyMonths: 3 } : ruleId === "target_reunion_window" ? { earliest: "2028-01-01", latest: "2030-01-01" } : {} } };
  }
  const optionId = answer ? null : question.options[0].id;
  validateAnswer(question, optionId, answer);
  if (answer) validateFeatureValue(featureById.get(question.featureIds[0])!, answerValue(question, { optionId, answer }));
  return { optionId, ...(answer ? { answer } : {}) };
}
export function initialFixture(): AssessmentSnapshot {
  const snapshot: AssessmentSnapshot = { revision: 0, responses: [], corrections: [], consentPurposes: [] };
  while (!initialAssessment(snapshot).complete) {
    const question = nextInitialQuestion(snapshot);
    if (!question || snapshot.responses.length >= 40) throw new Error("Initial fixture cannot complete in 40 non-restricted answers");
    snapshot.responses.push({ id: crypto.randomUUID(), questionId: question.id, questionVersion: question.version,
      ...fixtureAnswer(question), active: true, status: "answered", createdAt: "2026-12-14T00:00:00Z",
      presentedOrder: question.options.map(option => option.id) } as Response);
    snapshot.revision++;
  }
  return snapshot;
}
