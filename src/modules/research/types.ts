import { z } from "zod";
export const researchConsentSchema = z.object({
  active: z.boolean(),
  version: z.literal("2026-12-11"),
}).strict();
export type ResearchDashboard = {
  cohort: string; synthetic: true; minimumGroup: number; minimumComplement: number;
  cells: Array<{ label: string; count: number | null; suppressed: boolean }>;
  releasedAt: string | null; notice: string;
};
