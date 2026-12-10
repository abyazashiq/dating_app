import { authoredItems } from "@/src/content/questions";
import type { FeatureDefinition } from "@/src/modules/assessment/types";

const restrictedIds = new Set([
  "interact.affection.physical_affection_comfort", "interact.affection.intimacy_expectations",
  "practical.region.accessible_meeting_needs", "life.habits.smoking_preference", "life.habits.alcohol_preference",
]);
const essentials = new Set(["rel.intent.objective", "rel.structure.preferred_structure", "rel.children.child_intent"]);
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
export const featureDefinitions: FeatureDefinition[] = authoredItems.map(item => {
  const restricted = item.dimension === "world.politics" || item.dimension === "world.belief" || restrictedIds.has(item.id);
  const essential = essentials.has(item.id);
  const suffix = item.id.split(".").at(-1)!;
  return {
    id: item.id, version: 1, domain: item.dimension.split(".")[0], dimension: item.dimension,
    kind: "category", description: item.prompt, whyItMatters: dimensionPurpose[item.dimension],
    sensitivity: restricted ? "restricted" : "personal",
    role: contextSuffixes.has(suffix) ? "context" : essential ? "gating" : "scored",
    elicitation: "direct_only", comparatorId: contextSuffixes.has(suffix) ? "context_only" : "explicit_acceptance_set_v1",
    options: item.choices, defaultImportance: 0.5, essential,
    ...(restricted ? { consentPurpose: `assessment:${item.dimension}` } : {}),
    relatedFeatureIds: authoredItems.filter(other => other.dimension === item.dimension && other.id !== item.id).map(other => other.id),
  };
});
export const featureById = new Map(featureDefinitions.map(feature => [feature.id, feature]));
