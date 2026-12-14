// Browser-safe and framework-independent public seam. Server callers use ./server.
export { chapters, questions, featureDefinitions, featureById, questionById, legacyQuestions, legacyQuestionById, allQuestionVersions, getQuestion } from "./content";
export { activeResponses, activeCorrections, deriveEvidence, deriveResponseEvidence, isEligible, nextQuestion, validateContent, selectionVersion } from "./engine";
export type { Attribute, FeatureDefinition, FeatureState, Predicate, Question, LegacyQuestion, TypedQuestion, QuestionInput, Response, LegacyResponse, TypedResponse, Evidence, Correction, AssessmentSnapshot, TypedAnswer, TimeWindow, NumericRange, ConditionalValue, FeatureValue } from "./types";
export { macroDomains } from "@/src/content/features";
export { allFeatureVersions, legacyFeatureDefinitions, legacyFeatureById, getFeatureDefinition } from "@/src/content/features";
export { answerValue, formatFeatureValue, validateAnswer, validateFeatureValue, validateAcceptance, typedAnswerSchema, timeWindowSchema } from "./values";
export { initialAssessment, nextInitialQuestion, initialQuestionArea, isInitialQuestion, canAnswerWithoutRefinement, initialAnswersPerArea, initialAssessmentVersion } from "./initial";
