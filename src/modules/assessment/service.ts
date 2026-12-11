import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { acceptanceRuleSchema } from "@/src/contracts";
import { AppError } from "@/src/core/errors";
import { aggregateProfile, assessmentReadiness, buildReflections } from "@/src/modules/inference";
import { activeResponses, deriveEvidence, isEligible, nextQuestion } from "./engine";
import { chapters, featureById, questionById } from "./content";
import { commitAssessment, loadAssessment } from "./repository";
import type { Correction, Response } from "./types";

const base = { expectedRevision: z.number().int().min(0), idempotencyKey: z.string().uuid() };
export const assessmentCommandSchema = z.discriminatedUnion("type", [
  z.object({ ...base, type: z.literal("answer"), questionId: z.string().max(160), questionVersion: z.number().int(), optionId: z.string().max(30).nullable(), status: z.enum(["answered", "skipped"]) }),
  z.object({ ...base, type: z.literal("reopen"), questionId: z.string().max(160) }),
  z.object({ ...base, type: z.literal("consent"), purpose: z.string().max(160), enabled: z.boolean() }),
  z.object({ ...base, type: z.literal("correction"), featureId: z.string().max(160), attribute: z.enum(["value", "importance", "flexibility", "acceptablePartner", "certainty"]),
    action: z.enum(["correct", "confirm", "remove"]), value: z.unknown(), visibility: z.enum(["private", "shareable"]).default("private"),
    nonNegotiable: z.boolean().default(false), note: z.string().trim().max(500).default("") }),
]);
export type AssessmentCommand = z.infer<typeof assessmentCommandSchema>;
export async function getAssessment(userId: string, chapterId?: string) {
  if (chapterId && !chapters.some(chapter => chapter.id === chapterId)) throw new AppError("NOT_FOUND", "This chapter does not exist.", 404);
  const { snapshot, states, profileVersion } = await loadAssessment(userId);
  return {
    ...snapshot, responses: activeResponses(snapshot), profileVersion, states,
    nextQuestion: nextQuestion(snapshot, chapterId),
    readiness: assessmentReadiness(states, snapshot.consentPurposes),
    reflections: buildReflections(states, profileVersion),
  };
}
export async function saveAssessment(userId: string, command: AssessmentCommand) {
  const { snapshot, profileVersion } = await loadAssessment(userId);
  const now = new Date().toISOString();
  let response: Response | null = null;
  let correction: Correction | null = null;
  let withdrawn: string[] = [];
  if (command.type === "answer") {
    const question = questionById.get(command.questionId);
    if (!question || question.version !== command.questionVersion) throw new AppError("STATE_CONFLICT", "This question version has changed. Reload the chapter.", 409);
    if (!isEligible(question, snapshot)) throw new AppError("TOPIC_UNAVAILABLE", "This topic is not currently applicable or needs your permission.", 403);
    if (command.status === "skipped" && !question.skipAllowed) throw new AppError("ESSENTIAL_REQUIRED", "This explicit goal is needed before introductions. You can pause instead.");
    if (command.status === "answered" && !question.options.some(option => option.id === command.optionId)) throw new AppError("INVALID_OPTION", "Choose one of the available answers.");
    response = {
      id: crypto.randomUUID(), questionId: question.id, questionVersion: question.version,
      optionId: command.status === "skipped" ? null : command.optionId, status: command.status, active: true,
      createdAt: now, presentedOrder: question.options.map(option => option.id),
    };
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
      withdrawn = features.map(feature => feature.id);
      snapshot.responses = snapshot.responses.filter(item => !withdrawn.includes(item.questionId));
      snapshot.corrections = snapshot.corrections.filter(item => !withdrawn.includes(item.featureId));
    }
  } else {
    const feature = featureById.get(command.featureId);
     if (!feature) throw new AppError("NOT_FOUND", "Unknown topic.", 404);
     if (command.nonNegotiable && !["scored", "gating"].includes(feature.role)) {
       throw new AppError("BOUNDARY_NOT_SUPPORTED", "This topic is contextual and is not used to filter partners. It cannot be marked as a matching non-negotiable.");
     }
    if (feature.consentPurpose && !snapshot.consentPurposes.includes(feature.consentPurpose)) throw new AppError("CONSENT_REQUIRED", "Enable this optional topic before adding information.", 403);
    if (!isEligible(questionById.get(feature.id)!, snapshot)) throw new AppError("TOPIC_UNAVAILABLE", "Update the parent topic before correcting this conditional question.", 403);
    let value = command.value;
    if (command.action !== "remove") {
      if (command.attribute === "value") {
        if (typeof value !== "string" || !feature.options.includes(value)) throw new AppError("INVALID_VALUE", "Choose a stated position for this topic.");
      } else if (command.attribute === "acceptablePartner") {
        const parsed = acceptanceRuleSchema.parse(value);
        // Categorical registry only accepts an explicit set or any; never ordinal option IDs.
        if (parsed.type !== "set" && parsed.type !== "any") throw new AppError("INVALID_ACCEPTANCE", "Choose explicit acceptable positions.");
        if (parsed.type === "set" && parsed.values.some(item => !feature.options.includes(item))) throw new AppError("INVALID_ACCEPTANCE", "Choose positions from this topic.");
        value = parsed;
      } else value = z.number().min(0).max(1).parse(value);
    }
    if (command.nonNegotiable && command.attribute === "value") {
      const acceptance = snapshot.corrections.find(item => item.featureId === feature.id && item.attribute === "acceptablePartner" && item.action !== "remove");
      if (!acceptance) throw new AppError("ACCEPTANCE_REQUIRED", "State the partner positions you accept before making this a non-negotiable.");
    }
    correction = {
      featureId: feature.id, attribute: command.attribute, value: command.action === "remove" ? null : value,
      action: command.action, visibility: command.visibility, nonNegotiable: command.nonNegotiable,
      note: command.note, createdAt: now,
    };
    snapshot.corrections = [...snapshot.corrections.filter(item => !(item.featureId === feature.id && item.attribute === command.attribute)), correction];
  }
  snapshot.responses = activeResponses(snapshot);
  // Inapplicable dependent corrections cannot keep removed branches alive.
  const activeCorrections = snapshot.corrections.filter(item => isEligible(questionById.get(item.featureId)!, snapshot));
  const evidence = deriveEvidence(snapshot);
  const states = aggregateProfile(evidence, activeCorrections, profileVersion + 1, now);
  await commitAssessment({
    userId, expectedRevision: command.expectedRevision, key: command.idempotencyKey,
    commandHash: createHash("sha256").update(JSON.stringify(command)).digest("hex"),
    snapshot, response, correction, evidence, states, withdrawn,
  });
  return getAssessment(userId);
}
