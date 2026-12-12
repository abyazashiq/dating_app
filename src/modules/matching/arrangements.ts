import { z } from "zod";

export const householdPlans = ["equal_protected_careers", "outsourced_protected_careers"] as const;
export const financialPlans = ["separate_discretionary_shared_bills", "joint_budget_personal_allowances"] as const;
export const arrangementCities = ["bengaluru", "delhi-ncr", "mumbai", "pune", "hyderabad", "chennai", "kolkata"] as const;
const unique = <T,>(values: T[]) => new Set(values).size === values.length;
const date = z.iso.date();
export const relocationOptionSchema = z.object({
  cityId: z.enum(arrangementCities), earliest: date, latest: date,
}).strict().refine(v => v.earliest <= v.latest, "Choose an ordered moving window.");
export const arrangementsSchema = z.object({
  schemaVersion: z.literal(1),
  // null = not declared; [] = explicitly no alternatives. Neither is consent.
  household: z.array(z.enum(householdPlans)).max(2).refine(unique).nullable(),
  finances: z.array(z.enum(financialPlans)).max(2).refine(unique).nullable(),
  relocation: z.array(relocationOptionSchema).max(3)
    .refine(v => unique(v.map(o => o.cityId)), "Choose each destination once.").nullable(),
}).strict();
export type ArrangementDeclarations = z.infer<typeof arrangementsSchema>;
export type OwnArrangements = { declarations: ArrangementDeclarations; profileVersion: number };
export const saveArrangementsSchema = z.object({
  declarations: arrangementsSchema, version: z.number().int().nonnegative(),
}).strict();
export const emptyArrangements: ArrangementDeclarations = {
  schemaVersion: 1, household: null, finances: null, relocation: null,
};
