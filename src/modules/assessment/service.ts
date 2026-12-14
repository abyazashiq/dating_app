import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { AppError } from "@/src/core/errors";
import { aggregateIncremental, assessmentReadiness, buildReflections } from "@/src/modules/inference";
import { activeResponses, isEligible, nextQuestion } from "./engine";
import { chapters, featureById, getQuestion, questionById } from "./content";
import { answerValue, typedAnswerSchema, validateAcceptance, validateAnswer, validateFeatureValue } from "./values";
import { commitAssessment } from "./repository";
import { loadIncrementalAssessment } from "./incremental-repository";
import { incrementalEvidence, withdrawTopic } from "./incremental";
import type { Correction, Response } from "./types";
import { canAnswerWithoutRefinement, initialAssessment, nextInitialQuestion } from "./initial";

const base = { expectedRevision: z.number().int().min(0), idempotencyKey: z.string().uuid() };
export const assessmentCommandSchema = z.discriminatedUnion("type", [
  z.object({ ...base, type: z.literal("answer"), questionId: z.string().max(160), questionVersion: z.number().int(), optionId: z.string().max(30).nullable(), answer: typedAnswerSchema.optional(), status: z.enum(["answered", "skipped"]) }),
  z.object({ ...base, type: z.literal("reopen"), questionId: z.string().max(160) }),
  z.object({ ...base, type: z.literal("consent"), purpose: z.string().max(160), enabled: z.boolean() }),
  z.object({ ...base, type: z.literal("correction"), featureId: z.string().max(160), attribute: z.enum(["value", "importance", "flexibility", "acceptablePartner", "certainty"]),
    action: z.enum(["correct", "confirm", "remove"]), value: z.unknown(), visibility: z.enum(["private", "shareable"]).default("private"),
     nonNegotiable: z.boolean().default(false), note: z.string().trim().max(500).default(""), definitionVersion: z.number().int().optional() }),
]);
export type AssessmentCommand = z.infer<typeof assessmentCommandSchema>;
export async function getAssessment(userId: string, chapterId?: string) {
  if (chapterId && !chapters.some(chapter => chapter.id === chapterId)) throw new AppError("NOT_FOUND", "This chapter does not exist.", 404);
  const { snapshot, states, profileVersion, evidence, refinementUnlocked } = await loadIncrementalAssessment(userId);
  const initial = initialAssessment(snapshot);
  return {
    ...snapshot, responses: activeResponses(snapshot), profileVersion, states, reviewDate: new Date().toISOString().slice(0, 10),
    refinementUnlocked, initial,
    nextQuestion: initial.complete && refinementUnlocked ? nextQuestion(snapshot, chapterId, evidence) : nextInitialQuestion(snapshot, chapterId),
    readiness: assessmentReadiness(states, snapshot.consentPurposes, snapshot),
    reflections: initial.complete ? buildReflections(states, profileVersion) : [],
  };
}
export async function saveAssessment(userId: string, command: AssessmentCommand) {
   const { snapshot, profileVersion, states: previousStates, evidence: previousEvidence, refinementUnlocked } = await loadIncrementalAssessment(userId);
  // Commands replace arrays, so this shallow snapshot preserves the old graph.
  const before = { ...snapshot };
  const now = new Date().toISOString();
  let response: Response | null = null;
  let correction: Correction | null = null;
  let withdrawn: string[] = [];
  if (command.type === "answer") {
    const question = getQuestion(command.questionId, command.questionVersion);
     if (!question) throw new AppError("STATE_CONFLICT", "This question version is unavailable. Reload the chapter.", 409);
     if (!refinementUnlocked && !canAnswerWithoutRefinement(snapshot, question)) {
       throw new AppError("MEMBERSHIP_REQUIRED", "Further questions unlock after membership activation. You can still review or edit your saved answers.", 403);
     }
    if (!isEligible(question, snapshot)) throw new AppError("TOPIC_UNAVAILABLE", "This topic is not currently applicable or needs your permission.", 403);
    if (command.status === "skipped" && !question.skipAllowed) throw new AppError("ESSENTIAL_REQUIRED", "This explicit goal is needed before introductions. You can pause instead.");
    if (command.status === "answered") {
      try {
        validateAnswer(question, command.optionId, command.answer);
        if (command.answer) {
          validateFeatureValue(featureById.get(question.featureIds[0])!, answerValue(question, { optionId: command.optionId, answer: command.answer }));
        }
      } catch { throw new AppError("INVALID_VALUE", "Check the selected options, dates, ordering or numeric limits for this question."); }
    } else if (command.answer || command.optionId !== null) throw new AppError("INVALID_VALUE", "A skipped question cannot contain an answer.");
    const commonResponse = {
       id: crypto.randomUUID(), questionId: question.id, questionVersion: question.version,
       status: command.status, active: true,
       createdAt: now, presentedOrder: question.options.map(option => option.id),
     };
    response = command.status === "answered" && command.answer
      ? { ...commonResponse, optionId: null, answer: command.answer }
      : { ...commonResponse, optionId: command.status === "skipped" ? null : command.optionId };
    snapshot.responses = [...snapshot.responses.filter(item => item.questionId !== question.id), response];
  } else if (command.type === "reopen") {
    if (!questionById.has(command.questionId)) throw new AppError("NOT_FOUND", "Question not found.", 404);
    snapshot.responses = snapshot.responses.filter(item => !(item.questionId === command.questionId && item.status === "skipped"));
  } else if (command.type === "consent") {
    const features = [...featureById.values()].filter(feature => feature.consentPurpose === command.purpose);
    if (!features.length) throw new AppError("INVALID_PURPOSE", "Unknown optional topic.");
    snapshot.consentPurposes = snapshot.consentPurposes.filter(purpose => purpose !== command.purpose);
    if (command.enabled) snapshot.consentPurposes.push(command.purpose);
    else {
      const purged = withdrawTopic(snapshot, command.purpose);
      withdrawn = purged.withdrawn;
      Object.assign(snapshot, purged.snapshot);
    }
  } else {
     const feature = featureById.get(command.featureId);
      if (!feature) throw new AppError("NOT_FOUND", "Unknown topic.", 404);
     if (!refinementUnlocked && command.action !== "remove" && !previousStates.some(state => state.featureId === feature.id && state.value !== null) &&
         !snapshot.responses.some(item => item.active && item.status === "answered" && getQuestion(item.questionId, item.questionVersion)?.featureIds.includes(feature.id)) &&
         !snapshot.corrections.some(item => item.featureId === feature.id && item.action !== "remove")) {
       throw new AppError("MEMBERSHIP_REQUIRED", "Answer the initial question first. New detail beyond the initial assessment unlocks with membership.", 403);
     }
     if (command.nonNegotiable && !["scored", "gating"].includes(feature.role)) {
       throw new AppError("BOUNDARY_NOT_SUPPORTED", "This topic is contextual and is not used to filter partners. It cannot be marked as a matching non-negotiable.");
     }
    if (feature.consentPurpose && !snapshot.consentPurposes.includes(feature.consentPurpose)) throw new AppError("CONSENT_REQUIRED", "Enable this optional topic before adding information.", 403);
    if (!isEligible(questionById.get(feature.id)!, snapshot)) throw new AppError("TOPIC_UNAVAILABLE", "Update the parent topic before correcting this conditional question.", 403);
    let value = command.value;
    if (command.action !== "remove") {
      try {
        if (command.attribute === "value") value = validateFeatureValue(feature, value, command.definitionVersion ?? feature.version);
        else if (command.attribute === "acceptablePartner") value = validateAcceptance(feature, value);
        else value = z.number().min(0).max(1).parse(value);
      } catch { throw new AppError("INVALID_VALUE", "Use the controlled values and limits for this topic."); }
    }
    if (command.nonNegotiable && command.attribute === "value") {
      const acceptance = snapshot.corrections.find(item => item.featureId === feature.id && item.attribute === "acceptablePartner" && item.action !== "remove");
      if (!acceptance) throw new AppError("ACCEPTANCE_REQUIRED", "State the partner positions you accept before making this a non-negotiable.");
    }
    correction = {
      featureId: feature.id, attribute: command.attribute, value: command.action === "remove" ? null : value,
      action: command.action, visibility: command.visibility, nonNegotiable: command.nonNegotiable,
       note: command.note, createdAt: now,
       definitionVersion: command.definitionVersion ?? feature.version,
    };
    snapshot.corrections = [...snapshot.corrections.filter(item => !(item.featureId === feature.id && item.attribute === command.attribute)), correction];
  }
  const derived = incrementalEvidence(before, snapshot, previousEvidence);
  snapshot.responses = derived.snapshot.responses;
  const { evidence } = derived;
  const states = aggregateIncremental(evidence, derived.corrections, previousStates, derived.affectedFeatureIds, profileVersion + 1, now);
  await commitAssessment({
    userId, expectedRevision: command.expectedRevision, key: command.idempotencyKey,
    commandHash: createHash("sha256").update(JSON.stringify(command)).digest("hex"),
    snapshot, response, correction, evidence, states, withdrawn,
  });
  return getAssessment(userId);
}
