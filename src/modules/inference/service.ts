import "server-only";
import { getAssessment, saveAssessment, assessmentCommandSchema } from "@/src/modules/assessment/server";

export async function getReflection(userId: string) {
  const story = await getAssessment(userId);
  return { profileVersion: story.profileVersion, revision: story.revision, cards: story.reflections, states: story.states, readiness: story.readiness };
}
export async function correctFeature(userId: string, input: unknown) {
  const command = assessmentCommandSchema.parse(input);
  if (command.type !== "correction") throw new Error("Expected a correction command.");
  return saveAssessment(userId, command);
}
