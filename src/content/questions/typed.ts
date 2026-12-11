import type { Question, TypedAnswer } from "@/src/modules/assessment/types";
import { typedFeatureMetadata, typedOptionLabels } from "@/src/content/features/typed";

const prompts: Record<string, string> = {
  "geo.mobility.country_set": "Which listed countries would you genuinely consider for a future home? Choose all that fit, or skip if none are listed.",
  "geo.mobility.city_set": "Which listed cities would you consider for a future home? This does not change who you currently agree to meet.",
  "practical.region.acceptable_meeting_regions": "Which listed regions could work for meeting? Your separate profile preferences still control current introductions.",
  "life.leisure.interest_set": "Which leisure areas would you like to make room for? Choose all that fit.",
  "practical.time.meeting_availability": "Which meeting windows are realistically available in a typical week? Choose all that fit.",
  "practical.time.contact_windows": "Which contact windows are reliably available? Choose all that fit.",
  "geo.mobility.relocation_conditions": "Which conditions would you need before agreeing to move? Choose all that apply.",
  "practical.region.accessible_meeting_needs": "Optionally, which practical meeting arrangements would help? Choose all that apply.",
  "career.balance.weekly_hours_band": "What range of weekly work hours is typical for you?",
  "practical.region.travel_limit": "What range of one-way travel time is workable for a meeting?",
  "rel.marriage.timeline": "If marriage is wanted, what date window would you currently consider?",
  "rel.children.child_timing": "If you choose parenthood, what date window would you currently consider?",
  "career.education.study_timeline": "What date window could a course of study begin in?",
  "geo.distance.max_duration": "What maximum number of months apart could you knowingly agree to?",
  "practical.future.plan_review_date": "What date window would you choose to revisit your future plans?",
  "rel.intent.commitment_desire": "How central is building a committed partnership right now, from not a priority to a leading priority?",
  "rel.intent.intent_certainty": "How settled do your current relationship goals feel, from exploring to settled for now?",
  "interact.growth.novelty_openness": "How much room would you like for new experiences, from familiar routines to frequent novelty?",
  "geo.distance.reunion_plan": "Which explicit reunion agreement would you need before starting distance?",
};
export function typedQuestions(legacy: Question[]): Question[] {
  const upgraded: Question[] = legacy.flatMap(question => {
    const metadata = typedFeatureMetadata[question.id];
    if (!metadata) return [];
    const format = metadata.kind === "ordinal" ? "spectrum" : metadata.kind as TypedAnswer["type"];
    const options = metadata.options ? metadata.options.map((value, index) => ({
      id: `o${index + 1}`, label: typedOptionLabels[question.id]?.[value] ?? value,
      value, effects: [], branchHints: [],
    })) : question.options.map(option => ({ ...option, effects: [] }));
    return [{
      ...question, version: 2, format, prompt: prompts[question.id],
      context: "State only what you know. Leaving this unanswered means unknown, not unlimited or a midpoint. Your answer does not imply partner acceptance or willingness to change.",
      options,
      input: { min: metadata.allowedMin, max: metadata.allowedMax, unit: metadata.unit,
        step: format === "spectrum" ? 0.25 : 1, minItems: 1, maxItems: options.length,
        ruleIds: metadata.conditionalRuleIds },
    } satisfies Question];
  });
  const base = legacy.find(question => question.id === "life.leisure.interest_set")!;
  upgraded.push({
    ...base, id: "moment.leisure-priorities", version: 1, format: "ranking",
    prompt: "For a month with room for each, in what order would you make time for these leisure areas?",
    context: "Order all four by your current preference. This is conversation context, not a partner requirement or an importance score.",
    featureIds: ["life.leisure.interest_set"], prerequisites: [], followups: [],
    options: base.options.map(option => ({ ...option, effects: [] })),
    input: { minItems: 4, maxItems: 4 }, skipAllowed: true,
  });
  return upgraded;
}
