import type { Mechanic } from "@/src/content/games";
export type GameSummary = {
  id: string; connection_id: string; mechanic: Mechanic;
  stage: "invited" | "active" | "completed" | "declined" | "closed";
  state_version: number; current_round: number; created_by: string;
  personalization_source: "generic_pair_seed" | "mutually_permitted_public_topics";
};
export type GameRound = {
  id: string; ordinal: number; state: "open" | "revealed" | "skipped" | "closed";
  branch_prompt: string | null; version: number;
  snapshot: { id: string; version: number; scene: string; options: string[]; mechanic: Mechanic };
  answers: { user_id: string; choice: number; prediction: number | null }[];
  continuing: string[];
  reflections: { id: string; user_id: string; kind: string; body: string }[];
  arrangement: string | null; arrangement_by: string | null; arrangement_accepted: boolean;
};
export type GameSnapshot = GameSummary & {
  viewer_id: string;
  participants: { user_id: string; consent: boolean; paused: boolean }[];
  rounds: GameRound[];
};
