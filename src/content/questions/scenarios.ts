import type { Question } from "@/src/modules/assessment/types";

// Each option explicitly states BOTH observations. Nothing about identity, money,
// affection, acceptance, importance or flexibility is inferred from these moments.
const common: Pick<Question, "version" | "prerequisites" | "sensitivity" | "estimatedSeconds" | "coveragePriority" | "followups" | "skipAllowed" | "revealPolicy" | "locale" | "context"> = {
  version: 1, prerequisites: [], sensitivity: "ordinary", estimatedSeconds: 30,
  coveragePriority: 0.8, followups: [], skipAllowed: true, revealPolicy: "owner_only", locale: "en",
  context: "A hypothetical moment, not a label. Each option names two preferences. If neither pair fits, skip and answer the separate questions instead.",
};
function option(id: string, label: string, observations: [string, string][]): Question["options"][number] {
  return { id, label, branchHints: [], effects: observations.map(([featureId, observation]) => ({
    featureId, attribute: "value", observation, weight: 0.5, source: "direct",
    context: "explicit_hypothetical", rationale: "The option explicitly names this preference in a hypothetical situation; no incidental trait is inferred.",
  })) };
}
export const scenarioQuestions: Question[] = [
  {
    ...common, id: "moment.weekend-invitation", chapterId: "adventures", format: "scenario",
    prompt: "Saturday is free, and a day-trip invitation arrives that morning. Which pair of preferences fits you?",
    featureIds: ["life.routine.planning_style", "life.exploration.spontaneity"],
    options: [
      option("o1", "I like one anchor in a free day; for this trip I would first check existing commitments.", [
        ["life.routine.planning_style", "Have one anchor and leave room"], ["life.exploration.spontaneity", "Check existing commitments"],
      ]),
      option("o2", "I like deciding on the day; for this trip I would need little preparation.", [
        ["life.routine.planning_style", "Decide on the day"], ["life.exploration.spontaneity", "Little preparation"],
      ]),
      option("o3", "I like planning free days in advance; I would prefer more notice for the trip.", [
        ["life.routine.planning_style", "Plan in advance"], ["life.exploration.spontaneity", "Prefer more notice"],
      ]),
    ],
  },
  {
    ...common, id: "moment.friends-for-dinner", chapterId: "everyday", format: "scenario",
    prompt: "You can invite friends to a shared home. Which conversation and hosting arrangement would you enjoy?",
    featureIds: ["social.energy.group_size", "social.energy.hosting_preference"],
    options: [
      option("o1", "I enjoy a few people in conversation, and would host occasionally with notice.", [
        ["social.energy.group_size", "A few people"], ["social.energy.hosting_preference", "Occasionally with notice"],
      ]),
      option("o2", "I enjoy one-to-one conversation, and would keep home visits small.", [
        ["social.energy.group_size", "One-to-one"], ["social.energy.hosting_preference", "Small visits only"],
      ]),
      option("o3", "I enjoy large-group conversation, and would like to host frequently.", [
        ["social.energy.group_size", "A large group"], ["social.energy.hosting_preference", "Frequently"],
      ]),
    ],
  },
  {
    ...common, id: "moment.busy-day-contact", chapterId: "everyday", format: "tradeoff",
    prompt: "A workday leaves little room to talk. Which contact plan best states your preference?",
    featureIds: ["interact.communication.contact_frequency", "practical.time.contact_windows"],
    options: [
      option("o1", "One meaningful check-in is enough for me; evening is my most reliable window.", [
        ["interact.communication.contact_frequency", "One meaningful check-in"], ["practical.time.contact_windows", "Evening"],
      ]),
      option("o2", "I enjoy several brief exchanges; I have no fixed reliable contact window.", [
        ["interact.communication.contact_frequency", "Several brief exchanges"], ["practical.time.contact_windows", "No fixed window"],
      ]),
    ],
  },
];
