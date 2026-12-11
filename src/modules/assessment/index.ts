// Browser-safe and framework-independent public seam. Server callers use ./server.
export { chapters, questions, featureDefinitions, featureById, questionById } from "./content";
export { activeResponses, deriveEvidence, isEligible, nextQuestion, validateContent, selectionVersion } from "./engine";
export type { Attribute, FeatureDefinition, FeatureState, Predicate, Question, Response, Evidence, Correction, AssessmentSnapshot } from "./types";
export { macroDomains } from "@/src/content/features";
