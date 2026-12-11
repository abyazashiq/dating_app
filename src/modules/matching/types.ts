import type { AcceptanceRule } from "@/src/contracts";
export type MatchingFeature = {
  id: string; domain: string; dimension: string;
  kind: "ordinal" | "boolean" | "category" | "set" | "range" | "timeline" | "conditional";
  value: unknown; importance: number | null; acceptablePartner: AcceptanceRule | null;
  nonNegotiable: boolean; confirmed: boolean; visibility: "private" | "shareable";
  sensitivity: "ordinary" | "personal" | "restricted";
};
export type MatchResult = {
  eligible: boolean; pending: boolean; directionalA: number; directionalB: number;
  mutual: number; coverage: number; feasibility: number; rank: number;
  reasons: string[]; unresolved: string[];
};
export type Availability = { ready: boolean; sufficient: boolean; label: string; fictional: true; computedAt: string };
export type Recommendation = {
  id: string; display_name: string; age: number; city: string; bio: string;
  avatar_seed: string; avatar_media_id: string | null; explanation: string[]; label: string; fictional: true;
  sharedStory?: { topic: string; position: string | string[] }[];
};
