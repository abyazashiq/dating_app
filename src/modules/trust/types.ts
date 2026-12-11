import { z } from "zod";

export const targetSchema = z.object({ targetId: z.uuid() }).strict();
export const reportSchema = targetSchema.extend({
  category: z.enum(["harassment", "scam", "impersonation", "unsafe_behavior", "underage_concern", "inappropriate_content", "other"]),
  notes: z.string().trim().max(1000).default(""),
  evidence: z.string().trim().max(1000).default(""),
  evidenceNoticeAccepted: z.literal(true),
}).strict();
export const moderationSchema = z.object({
  reportId: z.uuid(),
  action: z.enum(["review", "warn", "restrict", "suspend", "restore", "dismiss", "restore_credit"]),
  connectionId: z.uuid().optional(),
  reason: z.string().trim().min(10).max(1000),
  version: z.number().int().positive(),
}).strict();
export const deletionSchema = z.object({
  password: z.string().min(1).max(1024),
  confirmation: z.literal("DELETE MY ACCOUNT"),
}).strict();
export const settingsSchema = z.object({
  notificationsEnabled: z.boolean(), focusMode: z.boolean(), pauseDiscovery: z.boolean(),
}).strict();
export type ReportInput = z.infer<typeof reportSchema>;
export type ModerationInput = z.infer<typeof moderationSchema>;
