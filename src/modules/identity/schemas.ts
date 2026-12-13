import { z } from "zod";

export const CONSENT_VERSION = "2026-12-11";
export const genders = ["woman", "man", "nonbinary", "self-described"] as const;
export const intentions = ["long-term", "marriage", "exploring"] as const;
export const avatarSeeds = ["sunrise", "tide", "grove", "clay"] as const;
export const profileSchema = z.object({
  display_name: z.string().trim().min(1).max(60),
  city_id: z.string().min(1).max(60),
  bio: z.string().trim().max(1000),
  gender: z.enum(genders),
  intention: z.enum(intentions),
  avatar_seed: z.enum(avatarSeeds),
}).strict();
export const preferencesSchema = z.object({
  min_age: z.number().int().min(18).max(120),
  max_age: z.number().int().min(18).max(120),
  genders: z.array(z.enum(genders)).min(1).max(4),
  city_ids: z.array(z.string().min(1).max(60)).min(1).max(20),
  intentions: z.array(z.enum(intentions)).min(1).max(3),
}).strict().refine(v => v.min_age <= v.max_age, "Minimum age must not exceed maximum age.");
export const profileEditSchema = z.object({
  profile: profileSchema, version: z.number().int().nonnegative(),
}).strict();
export const preferencesEditSchema = z.object({
  preferences: preferencesSchema, version: z.number().int().nonnegative(),
}).strict();
export const consentSchema = z.object({
  purpose: z.enum(["research", "sensitive_topics"]),
  version: z.literal(CONSENT_VERSION), granted: z.boolean(),
}).strict();
export type Profile = z.infer<typeof profileSchema>;
export type Preferences = z.infer<typeof preferencesSchema>;
export type Region = { id: string; name: string };
export type Account = {
  id: string; role: "member" | "moderator" | "admin"; mode: "evaluation" | "live";
  cohort: string; status: "pending_email" | "active" | "suspended" | "deleted"; dob: string;
  onboarding_complete: boolean; discovery_state: string; profile_version: number;
  last_active: string;
};
export type Consent = { purpose: string; version: string; granted_at: string; withdrawn_at: string | null };
export type IdentitySnapshot = {
  account: Account; profile: Profile | null; preferences: Preferences | null;
  consents: Consent[]; regions: Region[];
};
