import type { AuthoredItem } from "@/src/modules/assessment/types";
export const adventures: Record<string, readonly AuthoredItem[]> = {
  "life.exploration": [
    ["novelty_preference", "For a free afternoon, which balance would you choose?", "Something entirely new|A new variation on a favourite|A familiar favourite|Decide by energy that day"],
    ["spontaneity", "A last-minute day trip becomes possible. What would you need?", "Little preparation|Check existing commitments|A rough plan and budget|Prefer more notice"],
    ["comfort_with_routine", "How does repeating a favourite weekend plan feel to you?", "Comforting most weeks|Good with occasional changes|Enjoyable only occasionally|I prefer regular variety"],
    ["partner_interest_openness", "A partner loves an activity you do not. What would you genuinely consider?", "Try it with them|Join occasionally|Support it as their separate interest|Look for a different shared activity"],
    ["adventure_level", "What sort of unfamiliar experience would you choose?", "A new local place|A guided outing|A challenging trip|Something with substantial uncertainty"],
    ["new_experience_frequency", "How often would you enjoy trying something unfamiliar together?", "Weekly|Monthly|A few times a year|When an appealing idea appears"],
  ],
  "practical.future": [
    ["job_offer_certainty", "How settled are any job-related changes in your next year?", "No change planned|Exploring possibilities|An offer or decision is pending|A change is confirmed"],
    ["study_plan_certainty", "How settled are your plans for future study?", "No study planned|Exploring courses|Applications or decisions pending|A place or course is confirmed"],
    ["family_plan_uncertainty", "How predictable are your family-related responsibilities over the next year?", "Mostly predictable|Some changes possible|A significant change is likely|Too uncertain to plan yet"],
    ["anticipated_obligations", "What broad new commitment might need space in your near future?", "Care responsibilities|Work or study transition|A move|No anticipated new commitment"],
    ["contingency_preference", "If a shared plan becomes impossible, what approach would you prefer?", "Have a fallback already agreed|Design a new plan together|Pause until circumstances settle|Keep several options open"],
    ["plan_review_date", "When would you like to revisit the future plans you have shared here?", "In one month|In three months|In six months|When a significant change happens"],
  ],
};
