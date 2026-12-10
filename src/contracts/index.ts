import { z } from "zod";

export const uuidSchema = z.string().uuid();
export const accountModeSchema = z.enum(["evaluation", "live"]);
export const discoveryStateSchema = z.enum(["onboarding", "waiting", "eligible", "active", "paused", "exited", "suspended"]);
export const connectionStateSchema = z.enum(["reserved", "qualified", "closed", "blocked", "expired"]);
export const visibilitySchema = z.enum(["private", "shareable"]);
export const featureKindSchema = z.enum(["ordinal", "boolean", "category", "set", "range", "timeline", "conditional"]);
export const sensitivitySchema = z.enum(["ordinary", "personal", "restricted"]);
export const evidenceSourceSchema = z.enum(["direct", "inferred", "confirmed", "corrected"]);
export const acceptanceRuleSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("set"), values: z.array(z.string()).max(100) }),
  z.object({ type: z.literal("range"), min: z.number(), max: z.number() }).refine(v => v.min <= v.max),
  z.object({ type: z.literal("any") }),
  z.object({ type: z.literal("conditional"), ruleId: z.string().max(100), args: z.record(z.string(), z.unknown()) }),
]);
export type AccountMode = z.infer<typeof accountModeSchema>;
export type DiscoveryState = z.infer<typeof discoveryStateSchema>;
export type ConnectionState = z.infer<typeof connectionStateSchema>;
export type Visibility = z.infer<typeof visibilitySchema>;
export type FeatureKind = z.infer<typeof featureKindSchema>;
export type Sensitivity = z.infer<typeof sensitivitySchema>;
export type EvidenceSource = z.infer<typeof evidenceSourceSchema>;
export type AcceptanceRule = z.infer<typeof acceptanceRuleSchema>;
export type Actor = { id: string; role: "member" | "moderator" | "admin"; cohort: string; mode: AccountMode };
export type Result<T> =
  | { ok: true; data: T; requestId: string }
  | { ok: false; error: { code: string; message: string; fields?: Record<string, string> }; requestId: string };
