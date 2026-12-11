import type { FeatureDefinition } from "@/src/modules/assessment/types";

/** Deliberate, reviewed exceptions; never assign numeric meaning from option order. */
export const typedFeatureMetadata: Record<string, Partial<FeatureDefinition>> = {
  "geo.mobility.country_set": { kind: "set", comparatorId: "context_only", role: "context", options: ["IN", "CA", "DE", "GB", "US", "AU"] },
  "geo.mobility.city_set": { kind: "set", comparatorId: "context_only", role: "context", options: ["bengaluru", "mumbai", "delhi-ncr", "hyderabad", "pune", "chennai", "kolkata"] },
  "practical.region.acceptable_meeting_regions": { kind: "set", comparatorId: "context_only", role: "context", options: ["bengaluru", "mumbai", "delhi-ncr", "hyderabad", "pune", "chennai", "kolkata"] },
  "life.leisure.interest_set": { kind: "set", comparatorId: "shared_interests_v1", role: "context" },
  "practical.time.meeting_availability": { kind: "set", comparatorId: "set_overlap_v1", options: ["Weekday evenings", "Weekends", "Daytime on flexible days"] },
  "practical.time.contact_windows": { kind: "set", comparatorId: "set_overlap_v1", options: ["Morning", "Afternoon", "Evening"] },
  "geo.mobility.relocation_conditions": { kind: "set", comparatorId: "explicit_acceptance_set_v1", options: ["A viable work plan", "A shared plan and support network", "A clear return option"] },
  "practical.region.accessible_meeting_needs": { kind: "set", comparatorId: "context_only" },
  "career.balance.weekly_hours_band": { kind: "range", comparatorId: "range_overlap_v1", unit: "hours/week", allowedMin: 0, allowedMax: 100 },
  "practical.region.travel_limit": { kind: "range", comparatorId: "range_overlap_v1", unit: "minutes one way", allowedMin: 0, allowedMax: 360 },
  "rel.marriage.timeline": { kind: "timeline", comparatorId: "timeline_overlap_v1" },
  "rel.children.child_timing": { kind: "timeline", comparatorId: "timeline_overlap_v1" },
  "career.education.study_timeline": { kind: "timeline", comparatorId: "timeline_overlap_v1" },
  "geo.distance.max_duration": { kind: "timeline", comparatorId: "timeline_overlap_v1", unit: "months" },
  "practical.future.plan_review_date": { kind: "timeline", comparatorId: "context_only", role: "context" },
  "rel.intent.commitment_desire": { kind: "ordinal", comparatorId: "ordinal_gap_v1", allowedMin: 0, allowedMax: 1 },
  "rel.intent.intent_certainty": { kind: "ordinal", comparatorId: "context_only", allowedMin: 0, allowedMax: 1 },
  "interact.growth.novelty_openness": { kind: "ordinal", comparatorId: "ordinal_gap_v1", allowedMin: 0, allowedMax: 1 },
  "geo.distance.reunion_plan": { kind: "conditional", comparatorId: "conditional_feasibility_v1", conditionalRuleIds: ["firm_reunion_date", "target_reunion_window", "regular_review", "no_reunion_requirement"] },
};

export const typedOptionLabels: Record<string, Record<string, string>> = {
  "geo.mobility.country_set": { IN: "India", CA: "Canada", DE: "Germany", GB: "United Kingdom", US: "United States", AU: "Australia" },
  "geo.mobility.city_set": { bengaluru: "Bengaluru", mumbai: "Mumbai", "delhi-ncr": "Delhi NCR", hyderabad: "Hyderabad", pune: "Pune", chennai: "Chennai", kolkata: "Kolkata" },
  "practical.region.acceptable_meeting_regions": { bengaluru: "Bengaluru", mumbai: "Mumbai", "delhi-ncr": "Delhi NCR", hyderabad: "Hyderabad", pune: "Pune", chennai: "Chennai", kolkata: "Kolkata" },
};
