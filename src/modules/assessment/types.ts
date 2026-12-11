import type { AcceptanceRule, EvidenceSource, FeatureKind, Sensitivity, Visibility } from "@/src/contracts";

export type Attribute = "value" | "importance" | "flexibility" | "acceptablePartner" | "certainty";
export interface FeatureDefinition {
  id: string; version: number; domain: string; dimension: string; kind: FeatureKind;
  description: string; whyItMatters: string; domainLabel: string; reflectionContext: string;
  sensitivity: Sensitivity; role: "scored" | "gating" | "context" | "explanation";
  elicitation: "direct_only" | "direct_or_inference"; comparatorId: string; options: string[];
  defaultImportance: number; essential: boolean; consentPurpose?: string; relatedFeatureIds: string[];
  unit?: string; allowedMin?: number; allowedMax?: number; conditionalRuleIds?: string[];
}
export interface FeatureState {
  featureId: string; version: number; value: unknown | null; importance: number | null;
  flexibility: number | null; acceptablePartner: AcceptanceRule | null; certainty: number | null;
  evidenceStrength: number; source: EvidenceSource; evidenceIds: string[]; context: Record<string, unknown>;
  visibility: Visibility; confirmed: boolean; nonNegotiable: boolean; updatedAt: string; conflict: boolean;
  valueDefinitionVersion?: number;
}
export type Predicate =
  | { type: "answer_is"; questionId: string; optionIds: string[] }
  | { type: "consent_active"; purpose: string };
export interface Effect {
  featureId: string; attribute: Attribute; observation: unknown; weight: number;
  source: "direct" | "inferred"; context: string; rationale: string;
}
export type TimeWindow = { earliest?: string; latest?: string; durationMonths?: number; certainty?: number };
export type NumericRange = { min: number; max: number };
export type ConditionalValue = { ruleId: string; args: Record<string, unknown> };
export type FeatureValue = string | boolean | number | string[] | NumericRange | TimeWindow | ConditionalValue;
export type TypedAnswer =
  | { type: "set"; optionIds: string[] }
  | { type: "ranking"; optionIds: string[] }
  | { type: "range"; value: NumericRange }
  | { type: "timeline"; value: TimeWindow }
  | { type: "spectrum"; value: number }
  | { type: "conditional"; value: ConditionalValue };
export interface QuestionInput {
  min?: number; max?: number; step?: number; unit?: string; minItems?: number; maxItems?: number; ruleIds?: string[];
}
interface QuestionBase {
  id: string; version: number; chapterId: string;
  prompt: string; context: string; options: { id: string; label: string; value?: string; effects: Effect[]; branchHints: string[] }[];
  prerequisites: Predicate[]; featureIds: string[]; sensitivity: Sensitivity; estimatedSeconds: number;
  coveragePriority: number; followups: string[]; skipAllowed: boolean; revealPolicy: "owner_only"; locale: "en";
  /** Selection-only hint; never written into immutable definition metadata. */
  clarification?: boolean;
}
export type LegacyQuestion = QuestionBase & { format: "choice" | "scenario" | "tradeoff"; input?: undefined };
export type TypedQuestion = QuestionBase & { format: TypedAnswer["type"]; input: QuestionInput };
export type Question = LegacyQuestion | TypedQuestion;
export interface ResponseBase {
  id: string; questionId: string; questionVersion: number; optionId: string | null;
  status: "answered" | "skipped"; active: boolean; createdAt: string; presentedOrder: string[];
}
export type LegacyResponse = ResponseBase & { answer?: undefined };
export type TypedResponse = ResponseBase & { optionId: null; answer: TypedAnswer };
export type Response = LegacyResponse | TypedResponse;
export interface Evidence extends Effect {
  id: string; questionId: string; questionVersion: number; optionId: string;
  createdAt: string; active: boolean;
  definitionVersion?: number;
}
export interface Correction {
  featureId: string; attribute: Attribute; value: unknown; action: "correct" | "confirm" | "remove";
  visibility: Visibility; nonNegotiable: boolean; note: string; createdAt: string;
  /** Absent on immutable pre-typed corrections; those use the legacy categorical vocabulary. */
  definitionVersion?: number;
}
export interface AssessmentSnapshot {
  revision: number; responses: Response[]; corrections: Correction[]; consentPurposes: string[];
}
export type AuthoredItem = readonly [suffix: string, prompt: string, choices: string];
