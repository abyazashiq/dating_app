import { authoredItems } from "@/src/content/questions";
import type { FeatureDefinition } from "@/src/modules/assessment/types";
import { typedFeatureMetadata } from "./typed";

const restrictedIds = new Set([
  "interact.affection.physical_affection_comfort", "interact.affection.intimacy_expectations",
  "practical.region.accessible_meeting_needs", "life.habits.smoking_preference", "life.habits.alcohol_preference",
]);
const essentials = new Set(["rel.intent.objective", "rel.structure.preferred_structure", "rel.children.child_intent"]);
export const macroDomains = [
  { id: "A", label: "Relationship direction" }, { id: "B", label: "Values and worldview" },
  { id: "C", label: "Work, learning and location" }, { id: "D", label: "Money and household life" },
  { id: "E", label: "Communication and connection" }, { id: "F", label: "Family and social life" },
  { id: "G", label: "Everyday rhythms and exploration" }, { id: "H", label: "Practical feasibility" },
];
const domainForNamespace: Record<string, string> = {
  rel: "A", world: "B", career: "C", geo: "C", money: "D", home: "D",
  interact: "E", family: "F", social: "F", life: "G", practical: "H",
};
// Ordinary means eligible for limited soft preference comparison, NOT public.
// Money, family, belief, identity, intimate boundaries and access needs are excluded.
const ordinaryDimensions = new Set([
  "career.balance", "career.education", "geo.distance", "home.labour",
  "interact.communication", "interact.conflict", "interact.growth",
  "social.energy", "social.friendships", "life.routine", "life.leisure",
  "life.exploration", "practical.time",
]);
const personalOverrides = new Set(["geo.distance.travel_budget_band", "home.labour.caregiving_split"]);
const topicLabels: Record<string, string> = {
  "rel.intent": "relationship goals", "rel.pace": "relationship pace", "rel.structure": "relationship agreements",
  "rel.marriage": "marriage plans", "rel.children": "parenthood plans", "world.politics": "public issues",
  "world.belief": "volunteered beliefs and practices", "world.ethics": "everyday ethical expectations",
  "world.social": "shared decisions and personal freedoms", "world.culture": "cultural practices",
  "world.home": "belonging and home", "career.ambition": "work priorities", "career.balance": "work and personal time",
  "career.education": "learning plans", "geo.mobility": "possible moves", "geo.distance": "time living apart",
  "career.dual": "two careers", "money.spending": "spending priorities", "money.planning": "financial planning",
  "money.independence": "financial autonomy", "money.family": "family support", "home.labour": "household responsibilities",
  "interact.communication": "communication", "interact.conflict": "handling disagreement", "interact.support": "giving and receiving support",
  "interact.autonomy": "personal space", "interact.trust": "trust and boundaries", "interact.affection": "affection and comfort",
  "interact.growth": "learning and revisiting plans", "family.involvement": "family involvement",
  "family.living": "living arrangements", "social.energy": "social time", "social.friendships": "friendships",
  "life.routine": "daily routines", "life.habits": "volunteered everyday habits", "life.leisure": "leisure",
  "life.exploration": "trying new things", "practical.time": "realistic availability",
  "practical.region": "meeting arrangements", "practical.future": "plans that may change",
};
const contextSuffixes = new Set([
  "certainty", "intent_certainty", "arrangement_certainty", "parenting_certainty", "consent_discussion",
  "current_city", "country_set", "city_set", "acceptable_meeting_regions", "accessible_meeting_needs",
  "job_offer_certainty", "study_plan_certainty", "family_plan_uncertainty", "plan_review_date", "self_declared_belief",
]);
const dimensionPurpose: Record<string, string> = {
  "rel.intent": "Clarifies the kind of relationship sought without treating one goal as superior.",
  "rel.pace": "Helps two people discuss timing without pressuring either to move faster.",
  "rel.structure": "Supports explicit mutual agreements; no arrangement is assumed.",
  "rel.marriage": "Distinguishes marriage plans from general relationship commitment.",
  "rel.children": "Surfaces potentially incompatible family plans without demanding compromise.",
  "world.politics": "Offers optional issue-specific discussion, never an inferred political identity.",
  "world.belief": "Records only volunteered practices and acceptance; belief identities have no desirability score.",
  "world.ethics": "Supports discussion of everyday expectations and the reasons behind them.",
  "world.social": "Clarifies authority, personal autonomy and shared responsibilities.",
  "world.culture": "Makes room for different practices without ranking cultural backgrounds.",
  "world.home": "Separates emotional belonging from practical willingness to relocate.",
  "career.ambition": "Explores work priorities without ranking income or professional status.",
  "career.balance": "Identifies practical space for shared time.",
  "career.education": "Makes upcoming learning commitments visible for planning.",
  "geo.mobility": "Distinguishes temporary moves from a permanent home; specific cities remain identity preferences.",
  "geo.distance": "Tests explicitly acceptable distance arrangements rather than assuming tolerance.",
  "career.dual": "Supports mutually acceptable career arrangements, not forced sacrifice.",
  "money.spending": "Explores discretionary priorities without collecting exact income.",
  "money.planning": "Clarifies approaches to financial uncertainty and planning.",
  "money.independence": "Keeps financial autonomy separate from transparency and shared costs.",
  "money.family": "Makes broad family responsibilities discussable without recording private amounts.",
  "home.labour": "Includes both visible tasks and the work of household planning.",
  "interact.communication": "Supports workable communication rhythms without psychological labels.",
  "interact.conflict": "Identifies repair and processing preferences without assuming one ideal style.",
  "interact.support": "Distinguishes listening, practical help and personal space.",
  "interact.autonomy": "Helps protect independent time within mutually chosen commitments.",
  "interact.trust": "Makes privacy and boundary expectations explicit; surveillance is never required.",
  "interact.affection": "Supports optional, explicit comfort discussions; consent is never a negotiable score.",
  "interact.growth": "Explores processes for revisiting plans, not willingness to surrender boundaries.",
  "family.involvement": "Separates family contact, approval and decision authority.",
  "family.living": "Explores feasible household arrangements and privacy needs.",
  "social.energy": "Helps plan social time without assigning an introvert or extrovert label.",
  "social.friendships": "Supports continued friendships and mutually workable shared time.",
  "life.routine": "Makes daily coexistence preferences discussable.",
  "life.habits": "Records only voluntary broad habits, never a health or worth rating.",
  "life.leisure": "Offers conversation context; different interests are not an inherent incompatibility.",
  "life.exploration": "Distinguishes novelty preference from consent to any particular activity.",
  "practical.time": "Separates desired contact from actual availability.",
  "practical.region": "Supports feasible and accessible meetings without collecting precise location or diagnoses.",
  "practical.future": "Marks unsettled plans for review rather than presenting certainty that is not there.",
};

/** Original categorical bands, never numeric distances between option indices. */
export const legacyFeatureDefinitions: FeatureDefinition[] = authoredItems.map(item => {
  const restricted = item.dimension === "world.politics" || item.dimension === "world.belief" || restrictedIds.has(item.id);
  const essential = essentials.has(item.id);
  const suffix = item.id.split(".").at(-1)!;
  const domain = domainForNamespace[item.dimension.split(".")[0]];
  return {
    id: item.id, version: 2, domain, domainLabel: macroDomains.find(item => item.id === domain)!.label, dimension: item.dimension,
    reflectionContext: `${topicLabels[item.dimension]} — ${suffix.replaceAll("_", " ")}`,
    kind: "category", description: item.prompt, whyItMatters: dimensionPurpose[item.dimension],
    sensitivity: restricted ? "restricted" : ordinaryDimensions.has(item.dimension) && !personalOverrides.has(item.id) ? "ordinary" : "personal",
    role: contextSuffixes.has(suffix) ? "context" : essential ? "gating" : "scored",
    elicitation: "direct_only", comparatorId: contextSuffixes.has(suffix) ? "context_only" : "explicit_acceptance_set_v1",
    options: item.choices, defaultImportance: 0.5, essential,
    ...(restricted ? { consentPurpose: `assessment:${item.dimension}` } : {}),
    relatedFeatureIds: authoredItems.filter(other => other.dimension === item.dimension && other.id !== item.id).map(other => other.id),
  };
});
export const featureDefinitions: FeatureDefinition[] = legacyFeatureDefinitions.map(feature =>
  typedFeatureMetadata[feature.id] ? { ...feature, ...typedFeatureMetadata[feature.id], version: 3 } : feature);
export const legacyFeatureById = new Map(legacyFeatureDefinitions.map(feature => [feature.id, feature]));
export const allFeatureVersions = [...legacyFeatureDefinitions, ...featureDefinitions.filter(feature => feature.version === 3)];
export function getFeatureDefinition(id: string, version: number): FeatureDefinition | undefined {
  return allFeatureVersions.find(feature => feature.id === id && feature.version === version);
}
export const featureById = new Map(featureDefinitions.map(feature => [feature.id, feature]));
