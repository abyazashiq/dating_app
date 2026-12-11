import { z } from "zod";
import { acceptanceRuleSchema } from "@/src/contracts";
import { legacyFeatureDefinitions } from "@/src/content/features";
import type { ConditionalValue, FeatureDefinition, Question, Response, TypedAnswer } from "./types";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, "Use a valid ISO calendar date.");
const rangeSchema = z.object({ min: z.number().finite(), max: z.number().finite() }).strict().refine(value => value.min <= value.max);
export const timeWindowSchema = z.object({
  earliest: date.optional(), latest: date.optional(), durationMonths: z.number().int().min(0).max(1200).optional(),
  certainty: z.number().min(0).max(1).optional(),
}).strict().refine(value => !!(value.earliest || value.latest || value.durationMonths !== undefined), "Give a date or duration.")
  .refine(value => !value.earliest || !value.latest || value.earliest <= value.latest, "The end must follow the start.");
const uniqueIds = z.array(z.string().min(1).max(100)).max(100).refine(items => new Set(items).size === items.length);
const conditionalSchema = z.object({ ruleId: z.string().max(100), args: z.record(z.string(), z.unknown()) }).strict();
export const typedAnswerSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("set"), optionIds: uniqueIds }).strict(),
  z.object({ type: z.literal("ranking"), optionIds: uniqueIds }).strict(),
  z.object({ type: z.literal("range"), value: rangeSchema }).strict(),
  z.object({ type: z.literal("timeline"), value: timeWindowSchema }).strict(),
  z.object({ type: z.literal("spectrum"), value: z.number().min(0).max(1) }).strict(),
  z.object({ type: z.literal("conditional"), value: conditionalSchema }).strict(),
]);
export function validateConditional(definition: FeatureDefinition, value: unknown): ConditionalValue {
  const parsed = conditionalSchema.parse(value);
  if (!definition.conditionalRuleIds?.includes(parsed.ruleId)) throw new Error("Unknown condition.");
  if (parsed.ruleId === "firm_reunion_date") z.object({ date }).strict().parse(parsed.args);
  else if (parsed.ruleId === "target_reunion_window") timeWindowSchema.parse(parsed.args);
  else if (parsed.ruleId === "regular_review") z.object({ everyMonths: z.number().int().min(1).max(24) }).strict().parse(parsed.args);
  else if (parsed.ruleId === "no_reunion_requirement") z.object({}).strict().parse(parsed.args);
  else throw new Error("Condition has no validator.");
  return parsed;
}
/** Legacy strings remain meaningful only against their declared immutable definition. */
export function validateFeatureValue(definition: FeatureDefinition, value: unknown, definitionVersion = definition.version): unknown {
  if (definitionVersion === 2 && definition.version !== 2) {
    const legacy = legacyFeatureDefinitions.find(item => item.id === definition.id)!;
    return validateFeatureValue(legacy, value);
  }
  if (definitionVersion !== definition.version) throw new Error("Unknown feature definition version.");
  const controlled = (item: unknown) => z.enum(definition.options as [string, ...string[]]).parse(item);
  if (definition.kind === "category") return controlled(value);
  if (definition.kind === "boolean") return z.boolean().parse(value);
  if (definition.kind === "ordinal") return z.number().min(definition.allowedMin ?? 0).max(definition.allowedMax ?? 1).parse(value);
  if (definition.kind === "set") return uniqueIds.min(1).parse(value).map(controlled);
  if (definition.kind === "timeline") return timeWindowSchema.parse(value);
  if (definition.kind === "conditional") return validateConditional(definition, value);
  const parsed = rangeSchema.parse(value);
  if (parsed.min < (definition.allowedMin ?? -Infinity) || parsed.max > (definition.allowedMax ?? Infinity)) throw new Error("Range exceeds topic limits.");
  return parsed;
}
export function validateAcceptance(definition: FeatureDefinition, value: unknown) {
  const parsed = acceptanceRuleSchema.parse(value);
  if (parsed.type === "any") return parsed;
  if (parsed.type === "conditional") {
    if (parsed.ruleId === "set_overlap" && definition.kind === "set") {
      const args = z.object({ values: uniqueIds.min(1) }).strict().parse(parsed.args);
      if (args.values.some(value => !definition.options.includes(value))) throw new Error("Unknown set position.");
    } else if (parsed.ruleId === "range_overlap" && definition.kind === "range") {
      validateFeatureValue(definition, parsed.args);
    } else if (parsed.ruleId === "timeline_overlap" && definition.kind === "timeline") {
      const args = z.object({ earliest: date, latest: date }).strict().parse(parsed.args);
      if (args.earliest > args.latest) throw new Error("Reversed acceptance window.");
    } else throw new Error("Unknown acceptance condition for this topic.");
    return parsed;
  }
  if (parsed.type === "range") {
    if (!["ordinal", "range"].includes(definition.kind)) throw new Error("This topic has no numeric acceptance scale.");
    const bounds = rangeSchema.parse({ min: parsed.min, max: parsed.max });
    if (bounds.min < (definition.allowedMin ?? 0) || bounds.max > (definition.allowedMax ?? 1)) throw new Error("Acceptance exceeds topic limits.");
    return parsed;
  }
  if (!["category", "set"].includes(definition.kind) || new Set(parsed.values).size !== parsed.values.length ||
    parsed.values.some(item => !definition.options.includes(item))) throw new Error("Choose controlled partner positions.");
  return parsed;
}
export function validateAnswer(question: Question, optionId: string | null, answer?: TypedAnswer): void {
  if (["choice", "scenario", "tradeoff"].includes(question.format)) {
    if (answer || !question.options.some(option => option.id === optionId)) throw new Error("Choose an available answer.");
    return;
  }
  const parsed = typedAnswerSchema.parse(answer);
  if (optionId !== null || parsed.type !== question.format) throw new Error("Answer format does not match the question version.");
  if (parsed.type === "set" || parsed.type === "ranking") {
    if (parsed.optionIds.length < (question.input?.minItems ?? 1) || parsed.optionIds.length > (question.input?.maxItems ?? question.options.length) ||
      parsed.optionIds.some(id => !question.options.some(option => option.id === id))) throw new Error("Select the requested distinct options.");
  } else if (parsed.type === "range" &&
    (parsed.value.min < (question.input?.min ?? 0) || parsed.value.max > (question.input?.max ?? Infinity))) throw new Error("Range exceeds question limits.");
  else if (parsed.type === "spectrum" && ![0, 0.25, 0.5, 0.75, 1].includes(parsed.value)) throw new Error("Choose a spectrum step.");
}
export function answerValue(question: Question, response: Pick<Response, "answer" | "optionId">): unknown {
  const answer = response.answer;
  if (!answer) return question.options.find(option => option.id === response.optionId)?.label;
  return answer.type === "set" || answer.type === "ranking"
    ? answer.optionIds.map(id => {
      const option = question.options.find(option => option.id === id)!;
      return option.value ?? option.label;
    }) : answer.value;
}
export function formatFeatureValue(value: unknown): string {
  if (value === null || value === undefined) return "Not stated";
  if (Array.isArray(value)) return value.join(" · ");
  if (typeof value !== "object") return String(value);
  const item = value as Record<string, unknown>;
  if ("ruleId" in item) return `${String(item.ruleId).replaceAll("_", " ")}: ${formatFeatureValue(item.args)}`;
  if ("min" in item) return `${item.min}–${item.max}`;
  return Object.entries(item).map(([key, entry]) => `${key.replaceAll(/([A-Z])/g, " $1").toLowerCase()}: ${String(entry)}`).join("; ");
}
